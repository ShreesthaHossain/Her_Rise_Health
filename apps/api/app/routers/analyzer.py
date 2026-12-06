from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy.orm import Session
from starlette.concurrency import run_in_threadpool
from starlette.datastructures import FormData, UploadFile
from starlette.formparsers import MultiPartException, MultiPartParser

from app.account_db import get_account_db
from app.core.supabase_jwt import problem
from app.dependencies.auth import Identity, get_identity
from app.schemas_analyzer import AnalyzeOut
from app.services import analyzer_service as analyzer
from app.services.education_service import _consent_granted, _language, _limit

router = APIRouter(tags=["analyzer"])

MAX_BYTES = 5 * 1024 * 1024
# room for the multipart boundaries and the two small text fields around the file
BODY_LIMIT = MAX_BYTES + 64 * 1024
TOO_LARGE = ("file_too_large", "Upload a file up to 5 MB.")


class _InMemoryParser(MultiPartParser):
    # Starlette spools uploads over 1 MB to a temp file; the body is capped, so keep it all in memory.
    spool_max_size = BODY_LIMIT + 1


def _magic_ok(content_type: str, head: bytes) -> bool:
    if content_type == "image/jpeg":
        return head.startswith(b"\xff\xd8\xff")
    if content_type == "image/png":
        return head.startswith(b"\x89PNG\r\n\x1a\n")
    if content_type == "image/webp":
        return head[:4] == b"RIFF" and head[8:12] == b"WEBP"
    return head.startswith(b"%PDF-")


async def _read_capped(request: Request) -> bytes:
    """Read the body, stopping as soon as it passes the limit, so a huge upload is never fully received."""
    declared = request.headers.get("content-length", "")
    if declared.isdigit() and int(declared) > BODY_LIMIT:
        raise problem(413, *TOO_LARGE)
    body = bytearray()
    async for chunk in request.stream():
        body += chunk
        if len(body) > BODY_LIMIT:
            raise problem(413, *TOO_LARGE)
    return bytes(body)


async def _parse_form(request: Request, body: bytes) -> FormData:
    if not request.headers.get("content-type", "").startswith("multipart/form-data"):
        raise problem(400, "bad_form", "Send the file as multipart/form-data.")

    async def stream():
        yield body

    try:
        return await _InMemoryParser(request.headers, stream(), max_files=1, max_fields=2, max_part_size=1024).parse()
    except MultiPartException:
        raise problem(400, "bad_form", "The upload form could not be read.") from None


@router.post("/ai/analyze-document", response_model=AnalyzeOut)
async def analyze_document(
    request: Request,
    response: Response,
    identity: Identity = Depends(get_identity),
    db: Session = Depends(get_account_db),
) -> AnalyzeOut:
    response.headers["Cache-Control"] = "no-store"
    response.headers["Pragma"] = "no-cache"
    # consent first: no reason to receive a health document from someone who has not agreed to send it
    if not _consent_granted(db, identity.user_id):
        raise problem(403, "consent_required", "Accept the assistant consent before using the document reader.")
    form = await _parse_form(request, await _read_capped(request))
    try:
        kind = form.get("kind")
        language = form.get("language") or None
        file = form.get("file")
        if kind not in ("lab_report", "prescription"):
            raise problem(422, "invalid_kind", "kind must be lab_report or prescription.")
        if language not in (None, "bn", "en"):
            raise problem(422, "invalid_language", "language must be bn or en.")
        if not isinstance(file, UploadFile):
            raise problem(422, "file_required", "Attach a file.")
        if file.content_type not in analyzer.ALLOWED_TYPES:
            raise problem(400, "unsupported_file", "Upload a JPEG, PNG, WebP image or a PDF.")
        data = await file.read()
    finally:
        await form.close()
    if len(data) > MAX_BYTES:
        raise problem(413, *TOO_LARGE)
    if not _magic_ok(file.content_type, data[:12]):
        raise problem(400, "unsupported_file", "The file content does not match its type.")
    _limit(identity.user_id)
    chosen_language = _language(db, identity.user_id, language)
    # analyze() makes a blocking httpx call; keep it off the event loop
    return await run_in_threadpool(analyzer.analyze, data, file.content_type, chosen_language, kind)
