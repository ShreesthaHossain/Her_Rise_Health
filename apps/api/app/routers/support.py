from fastapi import APIRouter, Depends, Response
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from app.account_db import get_account_db
from app.services.support_service import create_support_request

router = APIRouter(tags=["support"])


class SupportRequestIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    kind: str = Field(pattern="^(subscription_interest|partnership_inquiry|organization_program|general_inquiry)$")
    contact_name: str = Field(min_length=2, max_length=80)
    email: str = Field(min_length=5, max_length=160, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    organization: str | None = Field(default=None, max_length=160)
    note: str | None = Field(default=None, max_length=500)


@router.post("/support-requests", status_code=201)
def post_support_request(body: SupportRequestIn, response: Response, db: Session = Depends(get_account_db)) -> dict:
    response.headers["Cache-Control"] = "no-store"
    return create_support_request(db, body.kind, body.contact_name, body.email, body.organization, body.note)
