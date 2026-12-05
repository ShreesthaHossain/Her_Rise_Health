import os
from pathlib import Path

os.environ["DATABASE_URL"] = "sqlite:///" + str(Path(__file__).resolve().parent / "test_herrise.db")
os.environ["SECRET_KEY"] = "test-secret-key-with-32-bytes-min"

import pytest
from fastapi.testclient import TestClient

from app.db import Base, engine, init_db
from app.main import app


@pytest.fixture()
def client():
    Base.metadata.drop_all(bind=engine)
    init_db()
    with TestClient(app) as test_client:
        yield test_client
    Base.metadata.drop_all(bind=engine)
    engine.dispose()
    db_path = Path(__file__).resolve().parent / "test_herrise.db"
    if db_path.exists():
        db_path.unlink(missing_ok=True)


def _register(client: TestClient, email: str = "a@example.com") -> None:
    response = client.post(
        "/api/v1/auth/register",
        json={"email": email, "password": "password1", "display_name": "A"},
    )
    assert response.status_code == 201


def test_health(client: TestClient):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_register_login_and_duplicate(client: TestClient):
    _register(client)
    duplicate = client.post(
        "/api/v1/auth/register",
        json={"email": "a@example.com", "password": "password1", "display_name": "A"},
    )
    assert duplicate.status_code == 409
    client.post("/api/v1/auth/logout")
    wrong = client.post("/api/v1/auth/login", json={"email": "a@example.com", "password": "nopepass"})
    assert wrong.status_code == 401
    ok = client.post("/api/v1/auth/login", json={"email": "a@example.com", "password": "password1"})
    assert ok.status_code == 200
    assert client.get("/api/v1/auth/me").json()["email"] == "a@example.com"


def test_draft_article_is_hidden(client: TestClient):
    listing = client.get("/api/v1/articles")
    slugs = [item["slug"] for item in listing.json()]
    assert "menstrual-health" in slugs
    assert "pcos-draft" not in slugs
    hidden = client.get("/api/v1/articles/pcos-draft")
    assert hidden.status_code == 404


def test_cycle_is_private(client: TestClient):
    _register(client, "owner@example.com")
    created = client.post(
        "/api/v1/cycles",
        json={"start_date": "2026-11-01", "flow": "medium"},
    )
    assert created.status_code == 201
    cycle_id = created.json()["id"]
    client.post("/api/v1/auth/logout")
    _register(client, "other@example.com")
    hidden = client.get("/api/v1/cycles")
    assert hidden.json() == []
    missing = client.delete(f"/api/v1/cycles/{cycle_id}")
    assert missing.status_code == 404


def test_warning_skips_any_model(client: TestClient):
    _register(client)
    client.post("/api/v1/auth/consents", json={"purpose": "ai_assist", "policy_version": "2026-11"})
    urgent = client.post("/api/v1/chat", json={"message": "I have severe bleeding"})
    assert urgent.status_code == 200
    assert urgent.json()["kind"] == "escalation"
    dose = client.post("/api/v1/chat", json={"message": "what medicine should I take"})
    assert dose.json()["kind"] == "refusal"
    plain = client.post("/api/v1/chat", json={"message": "what is a normal cycle"})
    assert plain.json()["kind"] == "unavailable"


def test_export_hides_other_user(client: TestClient):
    _register(client, "owner@example.com")
    client.post("/api/v1/cycles", json={"start_date": "2026-11-02", "flow": "light"})
    client.post("/api/v1/auth/logout")
    _register(client, "reader@example.com")
    exported = client.get("/api/v1/auth/me/export").json()
    assert exported["cycles"] == []


def test_default_secret_is_refused_outside_local():
    import pytest

    from app.core.config import Settings

    Settings(app_env="local", secret_key="dev-only-change-me").check_secrets()
    with pytest.raises(RuntimeError):
        Settings(app_env="production", secret_key="dev-only-change-me").check_secrets()
    Settings(app_env="production", secret_key="a-private-value-from-the-host").check_secrets()
