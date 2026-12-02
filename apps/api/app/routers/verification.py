from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.verification_link import prepare_verification_link

router = APIRouter(prefix="/auth", tags=["auth"])


class VerificationLinkIn(BaseModel):
    email: str = Field(min_length=3, max_length=320)
    password: str = Field(min_length=8, max_length=200)
    displayName: str = Field(default="", max_length=80)


@router.post("/verification-link")
def verification_link(body: VerificationLinkIn) -> dict[str, str]:
    if "@" not in body.email:
        raise HTTPException(status_code=400, detail="The verification link could not be prepared.")
    return prepare_verification_link(body.email, body.password, body.displayName)
