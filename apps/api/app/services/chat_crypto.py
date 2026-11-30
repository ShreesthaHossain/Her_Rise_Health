from cryptography.fernet import Fernet, InvalidToken

from app.core.config import settings
from app.core.supabase_jwt import problem


def _fernet() -> Fernet:
    raw = settings.chat_encryption_key.strip()
    if not raw:
        raise problem(503, "chat_storage_unconfigured", "Chat storage is not configured. The message was not saved.")
    try:
        return Fernet(raw.encode())
    except (ValueError, TypeError):
        raise problem(503, "chat_storage_unconfigured", "Chat storage is not configured. The message was not saved.") from None


def require_key() -> None:
    _fernet()


def encrypt_text(value: str) -> str:
    return _fernet().encrypt(value.encode()).decode()


def decrypt_text(value: str) -> str:
    try:
        return _fernet().decrypt(value.encode()).decode()
    except InvalidToken:
        raise problem(500, "chat_unreadable", "A saved message could not be read.") from None
