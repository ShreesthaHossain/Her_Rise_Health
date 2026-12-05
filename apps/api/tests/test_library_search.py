from datetime import UTC, datetime, timedelta
from uuid import uuid4

import jwt
from fastapi.testclient import TestClient

import app.models_education  # noqa: F401
from app.account_db import account_engine, open_account_session
from app.core.config import settings
from app.main import app
from app.models_account import AccountBase
from app.models_education import HealthArticle
from app.services.library_seed import seed_teaching_notes


def _auth(user_id) -> dict:
    payload = {
        "sub": str(user_id),
        "email": "reader@example.com",
        "iss": settings.supabase_jwt_issuer,
        "aud": "authenticated",
        "exp": datetime.now(UTC) + timedelta(minutes=10),
    }
    return {"Authorization": f"Bearer {jwt.encode(payload, settings.supabase_jwt_secret, algorithm='HS256')}"}


def test_published_notes_search_and_bookmarks():
    engine = account_engine()
    AccountBase.metadata.drop_all(bind=engine)
    AccountBase.metadata.create_all(bind=engine)
    db = open_account_session()
    seeded = seed_teaching_notes(db)
    draft_id = str(uuid4())
    db.add(
        HealthArticle(
            id=draft_id,
            slug="secret-draft-note",
            title="Secret draft marker",
            summary="This draft must stay private.",
            content="Secret draft marker should not be searchable.",
            language="en",
            topic="menstrual_health",
            review_status="draft",
            published_at=None,
        )
    )
    db.commit()
    db.close()

    assert seeded["created"] == seeded["notes"]
    assert seeded["notes"] >= 30
    again = open_account_session()
    second = seed_teaching_notes(again)
    assert second["created"] == 0
    assert second["updated"] == 0
    again.close()

    client = TestClient(app)
    english = client.get("/api/v1/education/articles", params={"q": "PCOS", "language": "en", "limit": 10})
    assert english.status_code == 200
    assert any(item["slug"] == "en-pcos" for item in english.json()["items"])
    bangla = client.get("/api/v1/education/articles", params={"q": "পিসিওএস", "language": "bn"})
    assert any(item["slug"] == "bn-pcos" for item in bangla.json()["items"])
    period = client.get("/api/v1/education/articles", params={"q": "মাসিকের ব্যথা", "language": "bn"})
    assert period.json()["total"] >= 1
    empty = client.get("/api/v1/education/articles", params={"q": ""})
    assert empty.json()["total"] == seeded["notes"]
    missing = client.get("/api/v1/education/articles", params={"q": "zzzz-not-a-health-topic"})
    assert missing.json()["items"] == []
    page = client.get("/api/v1/education/articles", params={"limit": 2, "offset": 2})
    assert len(page.json()["items"]) == 2
    assert page.json()["total"] == seeded["notes"]
    hidden = client.get("/api/v1/education/articles", params={"q": "Secret draft marker"})
    assert hidden.json()["items"] == []
    assert client.get("/api/v1/education/articles/secret-draft-note").status_code == 404
    assert client.get("/api/v1/education/articles/not-a-real-slug").status_code == 404

    detail = client.get("/api/v1/education/articles/en-cycle")
    assert detail.status_code == 200
    body = detail.json()
    assert body["sources"][0]["source_url"].startswith("https://")
    assert body["reviewer_name"] is None
    assert body["clinician_reviewed_rules"] is False
    assert body["other_language_slug"] == "bn-cycle"
    assert body["related"]
    assert all(item["language"] == "en" for item in body["related"])

    categories = client.get("/api/v1/education/articles/categories")
    menstrual = next(item for item in categories.json() if item["topic"] == "menstrual_health")
    assert menstrual["published_count"] >= 2
    assert menstrual["title_bn"]

    member = uuid4()
    other = uuid4()
    assert client.get("/api/v1/bookmarks").status_code == 401
    saved = client.post("/api/v1/bookmarks", json={"article_id": body["id"]}, headers=_auth(member))
    assert saved.status_code == 201
    assert client.delete(f"/api/v1/bookmarks/{saved.json()['id']}", headers=_auth(other)).status_code == 404
    assert client.delete(f"/api/v1/bookmarks/{saved.json()['id']}", headers=_auth(member)).status_code == 204
