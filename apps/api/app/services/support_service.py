"""Save interest in the three support paths.

A saved row is a request only. It does not set a price, charge a card,
sign a partnership, or list an organization as a client.
"""

from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.supabase_jwt import problem
from app.models_account import SupportRequest

KINDS = ("subscription_interest", "partnership_inquiry", "organization_program", "general_inquiry")
ORG_REQUIRED = ("partnership_inquiry", "organization_program")


def create_support_request(
    db: Session,
    kind: str,
    contact_name: str,
    email: str,
    organization: str | None,
    note: str | None,
) -> dict:
    if kind not in KINDS:
        raise problem(422, "invalid_kind", "Choose a supported request path.")
    cleaned_email = email.strip().lower()
    cleaned_org = (organization or "").strip()
    if kind in ORG_REQUIRED and len(cleaned_org) < 2:
        raise problem(422, "organization_required", "Name the organization. This does not sign anything.")
    if kind == "general_inquiry" and len((note or "").strip()) < 8:
        raise problem(422, "note_required", "Write a short message so the team knows how to help.")
    existing = db.scalar(
        select(SupportRequest).where(
            SupportRequest.kind == kind,
            SupportRequest.email == cleaned_email,
            SupportRequest.status == "received",
        )
    )
    if existing is not None:
        return {"id": existing.id, "kind": existing.kind, "status": existing.status, "already_saved": True}
    row = SupportRequest(
        kind=kind,
        contact_name=contact_name.strip(),
        email=cleaned_email,
        organization=cleaned_org or None,
        note=(note or "").strip() or None,
        status="received",
        created_at=datetime.now(timezone.utc),
    )
    db.add(row)
    db.commit()
    return {"id": row.id, "kind": row.kind, "status": row.status, "already_saved": False}


def list_support_requests(db: Session) -> dict:
    rows = db.scalars(select(SupportRequest).order_by(SupportRequest.created_at.desc())).all()
    return {
        "items": [
            {
                "id": row.id,
                "kind": row.kind,
                "contact_name": row.contact_name,
                "email": row.email,
                "organization": row.organization,
                "note": row.note,
                "status": row.status,
                "created_at": row.created_at.isoformat() if row.created_at else None,
            }
            for row in rows
        ]
    }
