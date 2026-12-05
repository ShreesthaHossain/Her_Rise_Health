import httpx
from fastapi import HTTPException

from app.core.config import settings


def prepare_verification_link(email: str, password: str, display_name: str) -> dict[str, str]:
    """Create a one-time verification token without sending mail.

    The hosted project's built-in mailer only delivers to Supabase team
    addresses. This stays on the API, which already holds the service role.
    """
    if settings.app_env != "local":
        raise HTTPException(status_code=403, detail="Verification links are prepared only while the app is running locally.")
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise HTTPException(status_code=500, detail="The server is missing the key that prepares verification links.")

    email = email.strip().lower()
    display_name = display_name.strip()[:80]
    redirect_to = f"{settings.frontend_url.rstrip('/')}/auth/callback?next=/onboarding"
    signup = _generate_link(
        {
            "type": "signup",
            "email": email,
            "password": password,
            "data": {"display_name": display_name, "terms_version": "2026-11-22"},
            "options": {"redirect_to": redirect_to},
        }
    )
    if signup["token_hash"]:
        return {"tokenHash": signup["token_hash"], "type": signup["type"] or "signup"}

    if not _already_registered(signup["message"]):
        raise HTTPException(status_code=400, detail="The verification link could not be prepared.")

    password_state = _password_accepted(email, password)
    if password_state == "signed-in":
        raise HTTPException(status_code=409, detail="This address is already confirmed. Sign in with the same password.")
    if password_state != "unconfirmed":
        raise HTTPException(status_code=400, detail="The verification link could not be prepared. Check the email and password, then try again.")

    magic = _generate_link({"type": "magiclink", "email": email, "options": {"redirect_to": redirect_to}})
    if not magic["token_hash"]:
        raise HTTPException(status_code=400, detail="The verification link could not be prepared.")
    return {"tokenHash": magic["token_hash"], "type": magic["type"] or "magiclink"}


def _already_registered(message: str) -> bool:
    text = message.lower()
    return "already" in text and ("registered" in text or "exists" in text)


def _generate_link(payload: dict) -> dict[str, str]:
    response = httpx.post(
        f"{settings.supabase_url.rstrip('/')}/auth/v1/admin/generate_link",
        headers=_service_headers(),
        json=payload,
        timeout=20,
    )
    try:
        data = response.json() if response.content else {}
    except ValueError:
        data = {}
    return {
        "token_hash": str(data.get("hashed_token") or ""),
        "type": str(data.get("verification_type") or ""),
        "message": str(data.get("msg") or data.get("message") or data.get("error_description") or data.get("error") or ""),
    }


def _password_accepted(email: str, password: str) -> str:
    response = httpx.post(
        f"{settings.supabase_url.rstrip('/')}/auth/v1/token?grant_type=password",
        headers=_service_headers(),
        json={"email": email, "password": password},
        timeout=20,
    )
    if response.status_code == 200:
        return "signed-in"
    text = response.text.lower()
    if "not_confirmed" in text or "not confirmed" in text:
        return "unconfirmed"
    return "no"


def _service_headers() -> dict[str, str]:
    key = settings.supabase_service_role_key
    return {"apikey": key, "Authorization": f"Bearer {key}", "Content-Type": "application/json"}
