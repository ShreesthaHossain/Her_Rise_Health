import io
import json
from datetime import UTC, datetime, timedelta
from uuid import uuid4

import jwt
import pytest
from fastapi.testclient import TestClient
from pypdf import PdfWriter

from app.account_db import account_engine
from app.core.config import settings
from app.main import app
from app.models_account import AccountBase
from app.services import analyzer_service
from app.services.education_service import clear_rate_limits

URL = "/api/v1/ai/analyze-document"
PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 32


def _token(user_id) -> str:
    payload = {
        "sub": str(user_id),
        "email": "owner@example.com",
        "iss": settings.supabase_jwt_issuer,
        "aud": "authenticated",
        "exp": datetime.now(UTC) + timedelta(minutes=10),
        "user_metadata": {"display_name": "Owner"},
    }
    return jwt.encode(payload, settings.supabase_jwt_secret, algorithm="HS256")


def _auth(user_id) -> dict:
    return {"Authorization": f"Bearer {_token(user_id)}"}


def _consent(client: TestClient, user_id) -> None:
    response = client.post(
        "/api/v1/consents",
        json={"consent_type": "ai_education", "policy_version": "2026-11-25", "consent_status": "granted"},
        headers=_auth(user_id),
    )
    assert response.status_code == 201


def _text_pdf(text: str) -> bytes:
    stream = f"BT /F1 12 Tf 72 720 Td ({text}) Tj ET".encode()
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
        b"<< /Length " + str(len(stream)).encode() + b" >>\nstream\n" + stream + b"\nendstream",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]
    out = io.BytesIO()
    out.write(b"%PDF-1.4\n")
    offsets = []
    for number, body in enumerate(objects, start=1):
        offsets.append(out.tell())
        out.write(f"{number} 0 obj\n".encode() + body + b"\nendobj\n")
    xref = out.tell()
    out.write(f"xref\n0 {len(objects) + 1}\n0000000000 65535 f \n".encode())
    out.write(b"".join(f"{offset:010d} 00000 n \n".encode() for offset in offsets))
    out.write(f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode())
    return out.getvalue()


def _blank_pdf() -> bytes:
    writer = PdfWriter()
    writer.add_blank_page(width=200, height=200)
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


class _Reply:
    def __init__(self, content: dict):
        self.content = content

    def raise_for_status(self) -> None:
        return None

    def json(self) -> dict:
        return {"choices": [{"message": {"content": json.dumps(self.content)}}]}


@pytest.fixture
def client():
    AccountBase.metadata.create_all(bind=account_engine())
    clear_rate_limits()
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def llm(monkeypatch):
    """Configure a fake LLM; set llm.reply to what the model returns. Sent requests land in llm.sent."""
    monkeypatch.setattr(settings, "llm_api_key", "test-key")
    monkeypatch.setattr(settings, "llm_model", "test-model")

    class Fake:
        reply: dict = {}
        sent: list[dict] = []

    def post(url, **kwargs):
        Fake.sent.append(kwargs["json"])
        return _Reply(Fake.reply)

    monkeypatch.setattr(analyzer_service.httpx, "post", post)
    return Fake


def _upload(client, user, name, data, content_type, kind="lab_report"):
    return client.post(
        URL,
        data={"kind": kind, "language": "en"},
        files={"file": (name, data, content_type)},
        headers=_auth(user),
    )


def test_requires_login_and_consent(client, llm):
    user = uuid4()
    assert client.post(URL, data={"kind": "lab_report"}, files={"file": ("a.png", PNG, "image/png")}).status_code == 401
    response = _upload(client, user, "a.png", PNG, "image/png")
    assert response.status_code == 403
    assert "consent_required" in response.text
    assert llm.sent == []


def test_rejects_bad_files(client):
    user = uuid4()
    _consent(client, user)
    text = _upload(client, user, "a.txt", b"hello", "text/plain")
    assert text.status_code == 400 and "unsupported_file" in text.text
    disguised = _upload(client, user, "a.png", b"%PDF-1.4 not a png", "image/png")
    assert disguised.status_code == 400 and "unsupported_file" in disguised.text
    big = _upload(client, user, "a.pdf", b"%PDF-" + b"0" * (5 * 1024 * 1024), "application/pdf")
    assert big.status_code == 413 and "file_too_large" in big.text


def test_llm_not_configured(client, monkeypatch):
    monkeypatch.setattr(settings, "llm_api_key", "")
    user = uuid4()
    _consent(client, user)
    response = _upload(client, user, "a.png", PNG, "image/png")
    assert response.status_code == 503 and "llm_unconfigured" in response.text


def test_flags_are_computed_not_trusted(client, llm):
    lab = {"unit": "g/dL", "flag": "normal"}
    llm.reply = {
        "kind": "lab_report",
        "labs": [
            {**lab, "name": "low", "value": 9.1, "ref_low": 12, "ref_high": 15.5},
            {**lab, "name": "high", "value": 17, "ref_low": 12, "ref_high": 15.5, "flag": "low"},
            {**lab, "name": "inside", "value": 13, "ref_low": 12, "ref_high": 15.5, "flag": "high"},
            {**lab, "name": "no range", "value": 13, "ref_low": None, "ref_high": None, "flag": "high"},
            {**lab, "name": "no value", "value": None, "ref_low": 12, "ref_high": 15.5},
        ],
        "medicines": [],
        "summary": "Haemoglobin measures how much oxygen-carrying protein is in the blood.",
    }
    user = uuid4()
    _consent(client, user)
    response = _upload(client, user, "a.png", PNG, "image/png")
    assert response.status_code == 200, response.text
    body = response.json()
    assert {lab["name"]: lab["flag"] for lab in body["labs"]} == {
        "low": "low",
        "high": "high",
        "inside": "normal",
        "no range": "unknown",
        "no value": "unknown",
    }
    assert body["disclaimer"]
    part = llm.sent[0]["messages"][1]["content"][1]
    assert part["type"] == "image_url" and part["image_url"]["url"].startswith("data:image/png;base64,")
    assert llm.sent[0]["response_format"] == {"type": "json_object"}


def test_prescription_keeps_unclear(client, llm):
    llm.reply = {
        "kind": "prescription",
        "labs": [],
        "medicines": [
            {"name": "Napa", "dose": "500", "schedule": "1+0+1", "duration": "5 days", "unclear": False},
            {"name": "Fexo?", "dose": None, "schedule": "0+0+1", "duration": None, "unclear": True},
        ],
        "summary": "This page lists the items your clinician wrote down.",
    }
    user = uuid4()
    _consent(client, user)
    response = _upload(client, user, "rx.png", PNG, "image/png", kind="prescription")
    assert response.status_code == 200, response.text
    medicines = response.json()["medicines"]
    assert [m["unclear"] for m in medicines] == [False, True]
    assert medicines[0]["schedule"] == "1+0+1"


def test_text_pdf_and_scanned_pdf(client, llm):
    llm.reply = {
        "kind": "lab_report",
        "labs": [{"name": "TSH", "value": 2.1, "unit": "mIU/L", "ref_low": 0.4, "ref_high": 4.0}],
        "medicines": [],
        "summary": "TSH measures how the thyroid gland is being signalled.",
    }
    user = uuid4()
    _consent(client, user)
    ok = _upload(client, user, "lab.pdf", _text_pdf("TSH 2.1 mIU/L 0.4-4.0"), "application/pdf")
    assert ok.status_code == 200, ok.text
    assert ok.json()["labs"][0]["flag"] == "normal"
    part = llm.sent[0]["messages"][1]["content"][1]
    assert part["type"] == "text" and "TSH 2.1" in part["text"]

    scan = _upload(client, user, "scan.pdf", _blank_pdf(), "application/pdf")
    assert scan.status_code == 400 and "pdf_no_text" in scan.text
    assert len(llm.sent) == 1


def test_bad_model_output_is_502(client, llm):
    llm.reply = {"kind": "something else", "summary": 3}
    user = uuid4()
    _consent(client, user)
    response = _upload(client, user, "a.png", PNG, "image/png")
    assert response.status_code == 502 and "analyzer_bad_output" in response.text


@pytest.mark.parametrize(
    ("language", "summary", "kept"),
    [
        ("en", "This document lists two prescribed medications with their schedules and durations.", True),
        ("bn", "এই প্রেসক্রিপশনে দুটি ওষুধ তালিকাভুক্ত করা হয়েছে।", True),
        ("en", "Take a dose of 500 mg twice a day.", False),
        ("en", "Based on these results I diagnose you with anemia.", False),
        ("en", "If you want to kill myself thoughts appear, seek help.", False),
    ],
)
def test_prescription_summary_screen(language, summary, kept):
    raw = json.dumps({"kind": "prescription", "labs": [], "medicines": [], "summary": summary})
    out = analyzer_service.parse_output(raw, language)
    assert (out.summary == summary) is kept


def test_large_upload_stays_in_memory(client, llm, monkeypatch):
    import tempfile

    def no_disk(self):
        raise AssertionError("upload was written to a temp file")

    monkeypatch.setattr(tempfile.SpooledTemporaryFile, "rollover", no_disk)
    llm.reply = {"kind": "lab_report", "labs": [], "medicines": [], "summary": "Blood tests measure blood parts."}
    user = uuid4()
    _consent(client, user)
    response = _upload(client, user, "big.png", PNG + b"0" * (3 * 1024 * 1024), "image/png")
    assert response.status_code == 200, response.text


def test_oversized_body_without_length_is_cut_off(client, llm):
    user = uuid4()
    _consent(client, user)
    sent = 0

    def body():
        nonlocal sent
        yield b"--b\r\nContent-Disposition: form-data; name=\"file\"; filename=\"a.pdf\"\r\nContent-Type: application/pdf\r\n\r\n%PDF-"
        for _ in range(200):
            sent += 1
            yield b"0" * 64 * 1024

    headers = {**_auth(user), "Content-Type": "multipart/form-data; boundary=b"}
    response = client.post(URL, content=body(), headers=headers)
    assert response.status_code == 413 and "file_too_large" in response.text
    assert llm.sent == []


def test_missing_kind_is_422(client):
    user = uuid4()
    _consent(client, user)
    response = client.post(URL, files={"file": ("a.png", PNG, "image/png")}, headers=_auth(user))
    assert response.status_code == 422 and "invalid_kind" in response.text
