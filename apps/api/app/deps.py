from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.core.security import read_user_id
from app.db import get_db
from app.models import User


def get_current_user(request: Request, db: Session = Depends(get_db)) -> User:
    token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(status_code=401, detail="Sign in required")
    user_id = read_user_id(token)
    user = db.get(User, user_id) if user_id else None
    if user is None:
        raise HTTPException(status_code=401, detail="Sign in required")
    return user
