"""Insert verified Dhaka women's health services. Skips a name that is already stored."""

from datetime import datetime, timezone

from sqlalchemy import select

from app.account_db import open_account_session
from app.models_education import HealthcareProvider

NOW = datetime.now(timezone.utc)
DGFP = "https://dgfp.gov.bd/site/page/d0b32063-e4cd-471c-af96-8c0574550727/"

ROWS = [
    {
        "name": "Prof. Dr. Musarrat Sultana",
        "profession": "MBBS, FCPS (Obstetrics and Gynaecology)",
        "specialty": "gynecology",
        "facility_name": "Dhaka Medical College Hospital",
        "division": "Dhaka",
        "district": "Dhaka",
        "area": "Dhaka",
        "address": "Dhaka Medical College Hospital, Dhaka",
        "phone": "01711389181",
        "booking_url": "https://dmch.gov.bd/category/department/gynae-obs-department/",
        "female_clinician": True,
        "online_consultation": False,
        "verification_source": "DMCH obstetrics and gynaecology page lists Prof. Dr. Musarrat Sultana as professor and head, with this phone. The AOFOG 2026 speaker note for this same post states MBBS from Dhaka Medical College and FCPS in Obstetrics and Gynaecology from the Bangladesh College of Physicians and Surgeons.",
    },
    {
        "name": "Obstetrics and Gynaecology, Dhaka Medical College Hospital",
        "profession": "Public hospital department",
        "specialty": "gynecology",
        "facility_name": "Dhaka Medical College Hospital",
        "division": "Dhaka",
        "district": "Dhaka",
        "area": "Dhaka",
        "address": "Dhaka Medical College Hospital, Dhaka",
        "phone": "0255165001",
        "booking_url": "http://dmch.gov.bd/contact/",
        "female_clinician": None,
        "online_consultation": False,
        "verification_source": "Official DMCH contact page lists hospital phone 0255165001. The department page is the same hospital.",
    },
    {
        "name": "Shaheed Suhrawardy Medical College Hospital",
        "profession": "Public hospital switchboard",
        "specialty": "other",
        "facility_name": "Shaheed Suhrawardy Medical College Hospital",
        "division": "Dhaka",
        "district": "Dhaka",
        "area": "Sher-e-Bangla Nagar",
        "address": "Sher-e-Bangla Nagar, Dhaka-1207",
        "phone": "0255026702",
        "booking_url": "https://shsmch.gov.bd/about-us/",
        "female_clinician": None,
        "online_consultation": False,
        "verification_source": "Official hospital about page lists Sher-e-Bangla Nagar, Dhaka-1207, and phone 0255026702.",
    },
    {
        "name": "MCHTI, Azimpur",
        "profession": "Mother and child health service line",
        "specialty": "obstetrics",
        "facility_name": "Maternal and Child Health Training Institute, Azimpur",
        "division": "Dhaka",
        "district": "Dhaka",
        "area": "Azimpur",
        "address": "Azimpur, Dhaka",
        "phone": "01313354400",
        "booking_url": DGFP,
        "female_clinician": None,
        "online_consultation": False,
        "verification_source": "DGFP mother and child centre list: MCHTI Azimpur service number 01313354400.",
    },
    {
        "name": "Mohammadpur Fertility Services and Training Centre",
        "profession": "Public fertility and mother-child service line",
        "specialty": "obstetrics",
        "facility_name": "Mohammadpur Fertility Services and Training Centre",
        "division": "Dhaka",
        "district": "Dhaka",
        "area": "Mohammadpur",
        "address": "Mohammadpur, Dhaka",
        "phone": "01313354403",
        "booking_url": DGFP,
        "female_clinician": None,
        "online_consultation": False,
        "verification_source": "DGFP mother and child centre list: MFSTC Mohammadpur service number 01313354403.",
    },
    {
        "name": "Mother and Child Health Training Institute, Mirpur",
        "profession": "Mother and child health service line",
        "specialty": "obstetrics",
        "facility_name": "Mother and Child Health Training Institute, Lalkuthi Bazar",
        "division": "Dhaka",
        "district": "Dhaka",
        "area": "Mirpur",
        "address": "Lalkuthi Bazar, Mirpur-1, Dhaka",
        "phone": "01313354404",
        "booking_url": DGFP,
        "female_clinician": None,
        "online_consultation": False,
        "verification_source": "DGFP mother and child centre list: Lalkuthi Bazar, Mirpur-1 service number 01313354404.",
    },
    {
        "name": "Shaheed Shamsunnesa Arjumani Mother and Child Centre",
        "profession": "Mother and child welfare centre",
        "specialty": "obstetrics",
        "facility_name": "Shaheed Shamsunnesa Arjumani Mother and Child Welfare Centre",
        "division": "Dhaka",
        "district": "Dhaka",
        "area": "Hazaribagh",
        "address": "Hazaribagh, Dhaka",
        "phone": "01313354406",
        "booking_url": DGFP,
        "female_clinician": None,
        "online_consultation": False,
        "verification_source": "DGFP mother and child centre list: Hazaribagh centre service number 01313354406.",
    },
]


def main() -> None:
    db = open_account_session()
    added: list[str] = []
    try:
        for item in ROWS:
            found = db.scalar(select(HealthcareProvider).where(HealthcareProvider.name == item["name"]))
            if found is not None:
                if found.profession != item["profession"] or found.female_clinician != item["female_clinician"]:
                    found.profession = item["profession"]
                    found.female_clinician = item["female_clinician"]
                    found.verification_source = item["verification_source"]
                    added.append(item["name"])
                continue
            db.add(HealthcareProvider(**item, verification_status="verified", verified_at=NOW))
            added.append(item["name"])
        db.commit()
    finally:
        db.close()
    print(f"added {len(added)}")
    for name in added:
        print(name)


if __name__ == "__main__":
    main()
