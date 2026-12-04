from datetime import UTC, datetime
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import create_access_token, hash_password, verify_password
from app.db import get_db
from app.deps import get_current_user
from app.models import ConsentRecord, MenstrualLog, SymptomEntry, User
from app.schemas import ConsentIn, ConsentOut, LocaleIn, LoginIn, RegisterIn, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])


def _set_cookie(response: Response, user_id: str) -> None:
    response.set_cookie(
        key="access_token",
        value=create_access_token(user_id),
        httponly=True,
        secure=not settings.is_local,
        samesite="lax",
        max_age=60 * 60 * 24 * 7,
        path="/",
    )


@router.post("/register", status_code=201)
def register(body: RegisterIn, response: Response, db: Session = Depends(get_db)) -> UserOut:
    email = body.email.lower()
    exists = db.scalar(select(User).where(User.email == email))
    if exists:
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    user = User(
        id=str(uuid4()),
        email=email,
        password_hash=hash_password(body.password),
        display_name=body.display_name.strip(),
        locale="bn",
    )
    db.add(user)
    db.commit()
    _set_cookie(response, user.id)
    return UserOut(id=user.id, email=user.email, display_name=user.display_name, locale=user.locale)


@router.post("/login")
def login(body: LoginIn, response: Response, db: Session = Depends(get_db)) -> UserOut:
    user = db.scalar(select(User).where(User.email == body.email.lower()))
    if user is None or not verify_password(user.password_hash, body.password):
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    _set_cookie(response, user.id)
    return UserOut(id=user.id, email=user.email, display_name=user.display_name, locale=user.locale)


@router.post("/logout", status_code=204)
def logout(response: Response) -> None:
    response.delete_cookie("access_token", path="/")


@router.get("/me")
def me(user: User = Depends(get_current_user)) -> UserOut:
    return UserOut(id=user.id, email=user.email, display_name=user.display_name, locale=user.locale)


@router.patch("/me")
def update_me(body: LocaleIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)) -> UserOut:
    user.locale = body.locale
    db.commit()
    return UserOut(id=user.id, email=user.email, display_name=user.display_name, locale=user.locale)


@router.get("/me/export")
def export_me(db: Session = Depends(get_db), user: User = Depends(get_current_user)) -> dict:
    consents = db.scalars(select(ConsentRecord).where(ConsentRecord.user_id == user.id)).all()
    cycles = db.scalars(select(MenstrualLog).where(MenstrualLog.user_id == user.id)).all()
    symptoms = db.scalars(select(SymptomEntry).where(SymptomEntry.user_id == user.id)).all()
    return {
        "email": user.email,
        "locale": user.locale,
        "consents": [
            {"purpose": item.purpose, "policy_version": item.policy_version} for item in consents
        ],
        "cycles": [{"id": item.id, "start_date": item.start_date.isoformat(), "flow": item.flow} for item in cycles],
        "symptoms": [{"id": item.id, "code": item.code, "severity": item.severity} for item in symptoms],
    }


@router.delete("/me", status_code=204)
def delete_me(response: Response, db: Session = Depends(get_db), user: User = Depends(get_current_user)) -> None:
    db.query(SymptomEntry).filter(SymptomEntry.user_id == user.id).delete()
    db.query(MenstrualLog).filter(MenstrualLog.user_id == user.id).delete()
    db.query(ConsentRecord).filter(ConsentRecord.user_id == user.id).delete()
    db.delete(user)
    db.commit()
    response.delete_cookie("access_token", path="/")


@router.get("/consents")
def list_consents(db: Session = Depends(get_db), user: User = Depends(get_current_user)) -> list[ConsentOut]:
    rows = db.scalars(select(ConsentRecord).where(ConsentRecord.user_id == user.id)).all()
    return [
        ConsentOut(
            id=row.id,
            purpose=row.purpose,
            policy_version=row.policy_version,
            granted_at=row.granted_at,
        )
        for row in rows
    ]


@router.post("/consents", status_code=201)
def grant_consent(
    body: ConsentIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> ConsentOut:
    row = ConsentRecord(
        id=str(uuid4()),
        user_id=user.id,
        purpose=body.purpose,
        policy_version=body.policy_version,
        granted_at=datetime.now(UTC),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return ConsentOut(
        id=row.id,
        purpose=row.purpose,
        policy_version=row.policy_version,
        granted_at=row.granted_at,
    )
