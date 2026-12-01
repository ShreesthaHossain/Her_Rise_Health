from fastapi import APIRouter, Depends, Query, Request, Response
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from app.account_db import get_account_db
from app.dependencies.auth import Identity, get_identity, load_chat_identity
from app.schemas_education import (
    ArticleIn,
    BookmarkIn,
    ChatIn,
    ChatOut,
    ConversationRename,
    DocumentIn,
    ProviderIn,
    ProviderPatch,
    RejectIn,
    ReviewIn,
    VerifyIn,
)
from app.services import education_service as education

router = APIRouter(tags=["education"])


def _private(response: Response) -> None:
    response.headers["Cache-Control"] = "no-store"
    response.headers["Pragma"] = "no-cache"


@router.post("/ai/chat", response_model=ChatOut)
def post_chat(
    body: ChatIn,
    request: Request,
    response: Response,
    db: Session = Depends(get_account_db),
) -> dict:
    _private(response)
    identity = load_chat_identity(request, db)
    if identity is None:
        return education.reply_without_storage(body.message, body.language)
    try:
        return education.ask(db, identity.user_id, body.message, body.language, body.conversation_id)
    except OperationalError:
        db.rollback()
        return education.reply_without_storage(body.message, body.language)


@router.get("/ai/conversations")
def get_conversations(
    response: Response,
    limit: int = Query(default=20, ge=1, le=50),
    cursor: str | None = None,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.list_conversations(db, identity.user_id, limit, cursor)


@router.post("/ai/conversations", status_code=201)
def post_conversation(
    body: ConversationRename,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.create_conversation(db, identity.user_id, body.title)


@router.get("/ai/conversations/{conversation_id}")
def get_conversation(
    conversation_id: str,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.read_conversation(db, identity.user_id, conversation_id)


@router.patch("/ai/conversations/{conversation_id}")
def patch_conversation(
    conversation_id: str,
    body: ConversationRename,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.rename_conversation(db, identity.user_id, conversation_id, body.title)


@router.delete("/ai/conversations/{conversation_id}", status_code=204)
def remove_conversation(
    conversation_id: str,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> Response:
    education.delete_conversation(db, identity.user_id, conversation_id)
    return Response(status_code=204, headers={"Cache-Control": "no-store"})


@router.get("/education/articles")
def get_articles(
    q: str = "",
    topic: str = "",
    language: str = "",
    limit: int = Query(default=20, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_account_db),
) -> dict:
    return education.list_articles(db, q, topic, language, limit, offset)


@router.get("/education/articles/categories")
def get_categories(db: Session = Depends(get_account_db)) -> list[dict]:
    return education.article_categories(db)


@router.get("/education/articles/{slug}")
def get_article(slug: str, db: Session = Depends(get_account_db)) -> dict:
    return education.read_article(db, slug)


@router.get("/education/recommendations")
def get_recommendations(
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.recommendations(db, identity.user_id)


@router.get("/bookmarks")
def get_bookmarks(
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.list_bookmarks(db, identity.user_id)


@router.post("/bookmarks", status_code=201)
def post_bookmark(
    body: BookmarkIn,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.add_bookmark(db, identity.user_id, body.article_id)


@router.delete("/bookmarks/{bookmark_id}", status_code=204)
def remove_bookmark(
    bookmark_id: str,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> Response:
    education.delete_bookmark(db, identity.user_id, bookmark_id)
    return Response(status_code=204, headers={"Cache-Control": "no-store"})


@router.get("/providers")
def get_providers(
    division: str = "",
    district: str = "",
    area: str = "",
    specialty: str = "",
    female_clinician: bool | None = None,
    online_consultation: bool | None = None,
    db: Session = Depends(get_account_db),
) -> dict:
    return education.list_providers(db, division, district, area, specialty, female_clinician, online_consultation)


@router.get("/providers/filters")
def get_provider_filters(db: Session = Depends(get_account_db)) -> dict:
    return education.provider_filters(db)


@router.get("/providers/{provider_id}")
def get_provider(provider_id: str, db: Session = Depends(get_account_db)) -> dict:
    return education.read_provider(db, provider_id)


@router.get("/admin/documents")
def get_documents(
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.list_documents(db, identity.user_id)


@router.post("/admin/documents", status_code=201)
def post_document(
    body: DocumentIn,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.create_document(db, identity.user_id, body)


@router.post("/admin/documents/{document_id}/submit-review")
def post_submit_document(
    document_id: str,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.submit_document(db, identity.user_id, document_id)


@router.post("/admin/documents/{document_id}/approve")
def post_approve_document(
    document_id: str,
    body: ReviewIn,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.approve_document(db, identity.user_id, document_id, body.review_notes)


@router.post("/admin/documents/{document_id}/reject")
def post_reject_document(
    document_id: str,
    body: RejectIn,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.reject_document(db, identity.user_id, document_id, body.review_notes)


@router.post("/admin/documents/{document_id}/publish")
def post_publish_document(
    document_id: str,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.publish_document(db, identity.user_id, document_id)


@router.post("/admin/documents/{document_id}/archive")
def post_archive_document(
    document_id: str,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.archive_document(db, identity.user_id, document_id)


@router.post("/admin/documents/{document_id}/index")
def post_index_document(
    document_id: str,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.index_document(db, identity.user_id, document_id)


@router.get("/admin/articles")
def get_admin_articles(
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.list_article_drafts(db, identity.user_id)


@router.post("/admin/articles", status_code=201)
def post_article(
    body: ArticleIn,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.create_article(db, identity.user_id, body)


@router.post("/admin/articles/{article_id}/submit-review")
def post_submit_article(
    article_id: str,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.submit_article(db, identity.user_id, article_id)


@router.post("/admin/articles/{article_id}/approve")
def post_approve_article(
    article_id: str,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.approve_article(db, identity.user_id, article_id)


@router.post("/admin/articles/{article_id}/publish")
def post_publish_article(
    article_id: str,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.publish_article(db, identity.user_id, article_id)


@router.get("/admin/providers")
def get_admin_providers(
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.list_admin_providers(db, identity.user_id)


@router.post("/admin/providers", status_code=201)
def post_provider(
    body: ProviderIn,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.create_provider(db, identity.user_id, body)


@router.patch("/admin/providers/{provider_id}")
def patch_admin_provider(
    provider_id: str,
    body: ProviderPatch,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.patch_provider(db, identity.user_id, provider_id, body)


@router.post("/admin/providers/{provider_id}/verify")
def post_verify_provider(
    provider_id: str,
    body: VerifyIn,
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.verify_provider(db, identity.user_id, provider_id, body)


@router.get("/admin/ai-evaluation")
def get_evaluation(
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.evaluation(db, identity.user_id)


@router.get("/admin/safety-events")
def get_safety_events(
    response: Response,
    db: Session = Depends(get_account_db),
    identity: Identity = Depends(get_identity),
) -> dict:
    _private(response)
    return education.safety_events(db, identity.user_id)
