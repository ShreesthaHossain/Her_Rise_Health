"""Load the healthindex.bd Mirpur doctor list.

A doctor who already has a card at another chamber keeps that card.
This adds a separate Mirpur card and does not copy degrees the page
did not print.
"""

import csv
from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import select

from app.account_db import open_account_session
from app.models_education import HealthcareProvider

CSV_PATH = Path(__file__).resolve().parents[1] / "data" / "ibn_sina_mirpur_healthindex_2026-12-02.csv"
NOW = datetime.now(timezone.utc)


def specialty_of(text: str) -> str:
    lowered = text.lower()
    if "nutri" in lowered or "diet" in lowered:
        return "nutrition"
    if "psycho" in lowered or "psychiatr" in lowered or "mental" in lowered:
        return "mental_health"
    if any(word in lowered for word in ("gynec", "gynaec", "obstet", "infertil")):
        return "gynecology"
    if any(word in lowered for word in ("medicine", "cardio", "family", "urolog", "gastro", "diabet", "surgery")):
        return "general_medicine"
    return "other"


def schedule_note(row: dict[str, str]) -> str:
    parts: list[str] = []
    days = row["weekly_days"].strip()
    hours = row["published_chamber_hours"].strip()
    degree = row["degree"].strip()
    room = row["room"].strip()
    if days:
        parts.append(f"Days: {days}.")
    if hours:
        parts.append(f"Hours: {hours}.")
    if degree:
        parts.append(f"Degree: {degree}.")
    if room:
        parts.append(f"Room: {room}.")
    parts.append("Published schedule, not a confirmed live slot.")
    note = row["notes"].strip()
    if note:
        parts.append(note)
    source = row["source_url"].strip()
    if source:
        parts.append(f"Source: {source}")
    return " ".join(parts)


def main() -> None:
    db = open_account_session()
    added = 0
    updated = 0
    try:
        with CSV_PATH.open(encoding="utf-8-sig", newline="") as handle:
            rows = list(csv.DictReader(handle))
        for row in rows:
            name = row["doctor_name"].strip()
            facility = row["chamber_branch"].strip()
            if not name or not facility:
                continue
            payload = {
                "profession": row["specialty"].strip()[:80],
                "specialty": specialty_of(row["specialty"]),
                "facility_name": facility[:160],
                "division": "Dhaka",
                "district": "Dhaka",
                "area": "Mirpur",
                "address": row["chamber_address"].strip(),
                "phone": row["appointment_phone"].strip()[:40] or None,
                "booking_url": row["source_url"].strip() or None,
                "female_clinician": None,
                "online_consultation": False,
                "verification_source": schedule_note(row),
            }
            found = db.scalar(
                select(HealthcareProvider).where(
                    HealthcareProvider.name == name,
                    HealthcareProvider.facility_name == payload["facility_name"],
                    HealthcareProvider.profession == payload["profession"],
                )
            )
            if found is None:
                db.add(HealthcareProvider(**payload, name=name, verification_status="verified", verified_at=NOW))
                added += 1
                continue
            for key, value in payload.items():
                setattr(found, key, value)
            found.verification_status = "verified"
            found.verified_at = NOW
            updated += 1
        db.commit()
    finally:
        db.close()
    print(f"added {added}")
    print(f"updated {updated}")


if __name__ == "__main__":
    main()
