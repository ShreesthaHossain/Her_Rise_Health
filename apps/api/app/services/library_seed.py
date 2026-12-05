"""Publish the existing teaching notes as library articles.

The notes already live in education_knowledge.NOTES. Each one is an original
summary with one stored source link. Seeding does not add a reviewer, a review
date, or any text that was not already in the note.
"""

from datetime import UTC, datetime
from uuid import uuid4

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models_education import ArticleSource, HealthArticle
from app.services.education_knowledge import NOTES, TeachingNote

TOPIC_OF = {
    "cycle": "menstrual_health",
    "cramps": "menstrual_health",
    "heavy": "menstrual_health",
    "irregular": "menstrual_health",
    "pms": "menstrual_health",
    "hygiene": "menstrual_health",
    "pcos": "pcos_awareness",
    "anaemia": "anemia_awareness",
    "endo": "reproductive_health",
    "fibroid": "reproductive_health",
    "adeno": "reproductive_health",
    "uti": "reproductive_health",
    "discharge": "reproductive_health",
    "sti": "reproductive_health",
    "contraception": "reproductive_health",
    "ovulation": "reproductive_health",
    "sexpain": "reproductive_health",
    "hpv": "reproductive_health",
    "reproductive": "reproductive_health",
    "breast": "breast_health",
    "nutrition": "nutrition",
    "meals": "nutrition",
    "comfort": "menstrual_health",
    "walk": "general_womens_health",
    "sleep": "mental_wellness",
    "stress": "mental_wellness",
    "pregnancy": "pregnancy_education",
    "miscarriage": "pregnancy_education",
    "breastfeed": "pregnancy_education",
    "postpartum": "pregnancy_education",
    "pph": "pregnancy_education",
    "menopause": "general_womens_health",
    "poi": "general_womens_health",
    "care": "healthcare_access",
    "access": "healthcare_access",
}


def _summary(text: str) -> str:
    for mark in (". ", "। "):
        if mark in text:
            return (text.split(mark, 1)[0] + mark.strip())[:240]
    return text[:240]


def seed_teaching_notes(db: Session) -> dict:
    created = 0
    updated = 0
    skipped = 0
    pending: list[tuple[str, TeachingNote]] = []
    now = datetime.now(UTC)
    for note in NOTES:
        stem = note.id.split("-", 1)[1]
        topic = TOPIC_OF.get(stem)
        if topic is None:
            raise RuntimeError(f"No topic mapping for {note.id}")
        existing = db.scalar(select(HealthArticle).where(HealthArticle.slug == note.id))
        if existing is not None:
            next_title = note.title[:160]
            next_summary = _summary(note.text)
            if existing.title != next_title or existing.summary != next_summary or existing.content != note.text:
                existing.title = next_title
                existing.summary = next_summary
                existing.content = note.text
                existing.updated_at = now
                updated += 1
            else:
                skipped += 1
            continue
        article_id = str(uuid4())
        db.add(
            HealthArticle(
                id=article_id,
                slug=note.id,
                title=note.title[:160],
                summary=_summary(note.text),
                content=note.text,
                language=note.language,
                topic=topic,
                review_status="published",
                reviewed_by=None,
                reviewed_at=None,
                published_at=now,
                created_at=now,
                updated_at=now,
            )
        )
        pending.append((article_id, note))
        created += 1
    db.flush()
    for article_id, note in pending:
        db.add(
            ArticleSource(
                id=str(uuid4()),
                article_id=article_id,
                source_title=note.source_title[:200],
                source_url=note.source_url,
                publisher="HerRise educational note",
                reviewed_at=None,
            )
        )
    db.commit()
    return {"created": created, "updated": updated, "skipped": skipped, "notes": len(NOTES)}
