"""Load published doctor rows from the checked directory CSV.

Names, chambers, phones, and hours are copied from that file. Degrees are not
added, because the file does not list them. An existing public-service row
with the same name is left unchanged.
"""

import csv
from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import select

from app.account_db import open_account_session
from app.models_education import HealthcareProvider

CSV_PATH = Path(__file__).resolve().parents[1] / "data" / "herrise_doctors_phone_hours_updated_2026-12-02.csv"
NOW = datetime.now(timezone.utc)


def specialty_of(text: str) -> str:
    lowered = text.lower()
    if "nutri" in lowered or "diet" in lowered:
        return "nutrition"
    if "psycho" in lowered or "mental" in lowered:
        return "mental_health"
    if any(word in lowered for word in ("gynec", "gynaec", "obstet", "infertil")):
        return "gynecology"
    if any(word in lowered for word in ("medicine", "cardio", "family", "urolog", "gastro", "diabet", "surgery")):
        return "general_medicine"
    return "other"


def area_of(branch: str, address: str) -> str:
    for place in ("Savar", "Dhanmondi", "Malibagh", "Jatrabari", "Mirpur", "Pallabi", "Shantinagar", "Kochukhet"):
        if place.lower() in f"{branch} {address}".lower():
            return place
    return "Dhaka"


def schedule_note(row: dict[str, str]) -> str:
    parts: list[str] = []
    days = row["weekly_days"].strip()
    hours = row["published_chamber_hours"].strip()
    if days:
        parts.append(f"Days: {days}.")
    if hours:
        parts.append(f"Hours: {hours}.")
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
    skipped = 0
    try:
        with CSV_PATH.open(encoding="utf-8-sig", newline="") as handle:
            rows = list(csv.DictReader(handle))
        for row in rows:
            name = row["doctor_name"].strip()
            if not name:
                continue
            facility = row["chamber_branch"].strip() or row["network"].strip()
            address = row["chamber_address"].strip() or facility
            source = row["source_url"].strip() or row["booking_url"].strip()
            profession = row["specialty"].strip()[:80]
            payload = {
                "profession": profession,
                "specialty": specialty_of(row["specialty"]),
                "facility_name": facility[:160],
                "division": "Dhaka",
                "district": "Dhaka",
                "area": area_of(facility, address),
                "address": address,
                "phone": row["appointment_phone"].strip()[:40] or None,
                "booking_url": source or None,
                "female_clinician": None,
                "online_consultation": False,
                "verification_source": schedule_note(row),
            }
            found = db.scalar(select(HealthcareProvider).where(HealthcareProvider.name == name))
            if found is not None and found.facility_name != payload["facility_name"]:
                skipped += 1
                print(f"kept existing row: {name}")
                continue
            if found is not None:
                for key, value in payload.items():
                    setattr(found, key, value)
                found.verification_status = "verified"
                found.verified_at = NOW
                updated += 1
                continue
            db.add(HealthcareProvider(**payload, name=name, verification_status="verified", verified_at=NOW))
            added += 1
        db.commit()
    finally:
        db.close()
    print(f"added {added}")
    print(f"updated {updated}")
    print(f"skipped {skipped}")


if __name__ == "__main__":
    main()
