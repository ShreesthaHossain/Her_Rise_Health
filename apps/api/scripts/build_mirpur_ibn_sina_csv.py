"""Turn the saved healthindex.bd Mirpur listing into a doctor CSV.

The listing is a directory page, not a live appointment board. Numbered
weekday rows and "Sitting today" are page chrome, so they are not copied.
A degree line that is not a recognizable qualification is left blank.
"""

import csv
import re
from pathlib import Path

SOURCE_TEXT = Path(
    r"C:\Users\User\.cursor\projects\d-SE-Study-SE-Study-9th-Semester-Capstone-Project-HerRise\agent-tools\d56e63a5-ad8c-4be6-9955-7f8e631618ef.txt"
)
OUT_PATH = Path(__file__).resolve().parents[1] / "data" / "ibn_sina_mirpur_healthindex_2026-12-02.csv"

SOURCE_URL = "https://healthindex.bd/en/hospital/ibn-sina-diagnostic-consultation-center-mirpur-dhaka"
FACILITY = "Ibn Sina Diagnostic & Consultation Center, Mirpur"
ADDRESS = "House#11, Haji Road, Avenue 3, Rupnagar, Mirpur-2, Dhaka-1216"
PHONE = "09610009621; 01847262996; 01847262998"
CHECKED = "2026-12-02"

HEADING = re.compile(r"^### (.+?)(?:\s+\d+)?$")
DOCTOR = re.compile(r"^- (.+)$")
DAY_CHIP = re.compile(r"^\d+\.\s+(?:Sat|Sun|Mon|Tue|Wed|Thu|Fri)$")
ROOM = re.compile(r"^Room:\s*(.+)$")
TIME = re.compile(r"\d{1,2}(?::\d{2})?\s*(?:AM|PM)?\s*[–-]\s*\d{1,2}(?::\d{2})?\s*(?:AM|PM)\b", re.I)
WEEKDAY = re.compile(r"\b(?:Sat|Sun|Mon|Tue|Wed|Thu|Fri|Every)\b", re.I)
SERIAL = re.compile(r"(\d[\d-]{6,}\d)")
SPELLING = {
    "Nutritution": "Nutrition",
    "Gastroentarology": "Gastroenterology",
    "Medicne": "Medicine",
    "Neuroloogy": "Neurology",
    "Buiding": "Building",
}
DEGREE = re.compile(
    r"\b(MBBS|BDS|BSc|MSc|BUMS|FCPS|MCPS|MD|MS|MRCP|MRCOG|DGO|DTCD|MPH|FACS|FICS|CCD|DA|DDS|DMD|MMed|PhD)\b",
    re.I,
)
GARBLED = re.compile(r"challenged diseases", re.I)
TITLE = re.compile(
    r"^(?:associate professor|assistant professor|assoc\. prof\.|asst\. prof\.|professor|prof\.|brig\.gen\.|dr\.|ms\.)\s+",
    re.I,
)


def tidy(text: str) -> tuple[str, bool]:
    cleaned = text
    for wrong, right in SPELLING.items():
        cleaned = cleaned.replace(wrong, right)
    return cleaned, cleaned != text


def personal_name(name: str) -> str:
    current = name.strip()
    previous = None
    while current != previous:
        previous = current
        current = TITLE.sub("", current).strip()
    return current.casefold()


def split_schedule(line: str) -> tuple[str, str]:
    if ";" in line:
        return "", line.strip()
    match = TIME.search(line)
    if not match:
        return "", line.strip()
    days = line[: match.start()].strip(" ;,")
    hours = line[match.start() :].strip()
    return days, hours


def parse(text: str) -> tuple[list[dict[str, str]], list[str]]:
    doctors: list[dict[str, str]] = []
    warnings: list[str] = []
    specialty = ""
    current: dict[str, str] | None = None
    in_doctors = False

    def finish() -> None:
        nonlocal current
        if current is None:
            return
        doctors.append(current)
        current = None

    for raw in text.splitlines():
        line = raw.strip()
        if line == "## Doctors":
            in_doctors = True
            continue
        if not in_doctors:
            continue
        if line.startswith("Report wrong information"):
            break
        if not line or line in {"Doctors sitting on", "160 doctors"} or line.startswith("Based on listed"):
            continue
        heading = HEADING.match(line)
        if heading:
            finish()
            specialty = heading.group(1).strip()
            continue
        doctor = DOCTOR.match(line)
        if doctor:
            finish()
            name = doctor.group(1).replace("Sitting today", "").strip()
            current = {
                "doctor_name": name,
                "specialty": specialty,
                "degree": "",
                "degree_note": "",
                "room": "",
                "days": "",
                "hours": "",
                "serial": "",
            }
            continue
        if current is None or DAY_CHIP.match(line):
            continue
        room = ROOM.match(line)
        if room:
            room_text, changed = tidy(room.group(1).strip())
            if changed:
                warnings.append(f"corrected a misspelled room word for {current['doctor_name']}")
            current["room"] = room_text
            continue
        if line == "Visiting hours not listed":
            continue
        if line.lower().startswith("call for serial"):
            found = SERIAL.search(line)
            current["serial"] = found.group(1) if found else ""
            continue
        if WEEKDAY.search(line) and TIME.search(line):
            days, hours = split_schedule(line)
            current["days"] = days
            current["hours"] = hours
            continue
        if DEGREE.search(line):
            if GARBLED.search(line):
                warnings.append(f"dropped unclear degree for {current['doctor_name']}: {line}")
                current["degree_note"] = "The directory degree line was not a clear qualification, so it was not copied."
                continue
            if current["degree"]:
                warnings.append(f"extra degree line for {current['doctor_name']}: {line}")
            degree, changed = tidy(line)
            if changed:
                warnings.append(f"corrected a misspelled qualification word for {current['doctor_name']}")
            current["degree"] = degree
            continue
        warnings.append(f"unused line under {current['doctor_name']}: {line}")
    finish()
    return doctors, warnings


def main() -> None:
    rows, warnings = parse(SOURCE_TEXT.read_text(encoding="utf-8"))
    merged: list[dict[str, str]] = []
    index: dict[tuple[str, str], dict[str, str]] = {}
    for row in rows:
        key = (row["doctor_name"].casefold(), row["specialty"].casefold())
        prior = index.get(key)
        if prior is None:
            index[key] = row
            merged.append(row)
            continue
        if row["hours"] and row["hours"] not in prior["hours"]:
            prior["hours"] = "; ".join(part for part in (prior["hours"], row["hours"]) if part)
            prior["days"] = ""
        if row["degree"] and row["degree"] != prior["degree"]:
            warnings.append(f"kept first degree for duplicate {row['doctor_name']}")
        if row["room"] and not prior["room"]:
            prior["room"] = row["room"]
        if row["serial"] and not prior["serial"]:
            prior["serial"] = row["serial"]
        warnings.append(f"merged duplicate listing: {row['doctor_name']} ({row['specialty']})")

    by_person: dict[tuple[str, str], dict[str, str]] = {}
    distinct: list[dict[str, str]] = []
    for row in merged:
        key = (personal_name(row["doctor_name"]), row["specialty"].casefold())
        prior = by_person.get(key)
        if prior is None:
            by_person[key] = row
            distinct.append(row)
            continue
        if row["degree"] and prior["degree"] and row["degree"] != prior["degree"]:
            distinct.append(row)
            warnings.append(f"kept separate listings for {row['doctor_name']} and {prior['doctor_name']}")
            continue
        if len(row["doctor_name"]) > len(prior["doctor_name"]):
            prior["doctor_name"] = row["doctor_name"]
        if row["degree"]:
            prior["degree"] = row["degree"]
        if row["room"] and not prior["room"]:
            prior["room"] = row["room"]
        if row["hours"] and row["hours"] not in prior["hours"]:
            prior["hours"] = "; ".join(part for part in (prior["hours"], row["hours"]) if part)
            prior["days"] = ""
        elif row["days"] and not prior["days"]:
            prior["days"] = row["days"]
        if row["serial"] and not prior["serial"]:
            prior["serial"] = row["serial"]
        warnings.append(f"merged title variant: {row['doctor_name']} ({row['specialty']})")
    merged = distinct

    with OUT_PATH.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(
            handle,
            fieldnames=[
                "network",
                "doctor_name",
                "specialty",
                "degree",
                "room",
                "chamber_branch",
                "chamber_address",
                "weekly_days",
                "published_chamber_hours",
                "appointment_phone",
                "source_url",
                "source_checked_date",
                "notes",
            ],
        )
        writer.writeheader()
        for row in merged:
            writer.writerow(
                {
                    "network": "Ibn Sina",
                    "doctor_name": row["doctor_name"],
                    "specialty": row["specialty"],
                    "degree": row["degree"],
                    "room": row["room"],
                    "chamber_branch": FACILITY,
                    "chamber_address": ADDRESS,
                    "weekly_days": row["days"],
                    "published_chamber_hours": row["hours"],
                    "appointment_phone": PHONE,
                    "source_url": SOURCE_URL,
                    "source_checked_date": CHECKED,
                    "notes": " ".join(
                        part
                        for part in (
                            f"Directory serial: {row['serial']}." if row["serial"] else "",
                            row["degree_note"],
                            "Listed on healthindex.bd. Call the chamber before travel. Not a confirmed live slot.",
                        )
                        if part
                    ),
                }
            )
    missing_hours = sum(1 for row in merged if not row["hours"])
    missing_degree = sum(1 for row in merged if not row["degree"])
    print(f"parsed {len(rows)}")
    print(f"written {len(merged)}")
    print(f"without hours {missing_hours}")
    print(f"without degree {missing_degree}")
    print(f"csv {OUT_PATH}")
    for warning in warnings:
        print(f"warning: {warning}")


if __name__ == "__main__":
    main()
