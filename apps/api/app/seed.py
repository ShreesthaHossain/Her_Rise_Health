import json
from uuid import uuid4

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Article, ArticleSource, Facility, WarningRule

SOURCE_NOTE = "Development seed. Phone numbers are omitted until the team verifies them."


def seed(db: Session) -> None:
    if db.scalar(select(Article.id).limit(1)):
        return

    published = Article(
        id=str(uuid4()),
        slug="menstrual-health",
        title_bn="মাসিক স্বাস্থ্য: যা জানা দরকার",
        title_en="Menstrual health: what to know",
        topic="menstrual",
        status="published",
        body_bn=(
            "মাসিক একটি স্বাভাবিক শারীরিক প্রক্রিয়া। তারিখ, দিনের সংখ্যা এবং রক্তের মাত্রা লিখে রাখলে "
            "নিজের ধরন বোঝা সহজ হয়। হালকা, মাঝারি বা বেশি—এই তিনটি শব্দ দিয়ে নিজের লগ রাখা যায়। "
            "ব্যথা বা মেজাজের পরিবর্তনও লগে রাখা যায়, কিন্তু লগ কোনো রোগের নাম দেয় না।\n\n"
            "HerRise তথ্য ও লগ রাখতে সাহায্য করে। এটি রোগ নির্ণয় করে না এবং ওষুধের পরামর্শ দেয় না। "
            "প্রচুর রক্তপাত, অজ্ঞান হয়ে যাওয়া, বা নিজের ক্ষতির কথা মনে হলে কাছের হাসপাতালে যোগাযোগ করুন।"
        ),
        body_en=(
            "A period is a normal body process. Writing down the dates, the length, and the flow "
            "makes your own pattern easier to see. You can log flow as light, medium, or heavy, "
            "and you can note pain or mood. A log does not name a disease.\n\n"
            "HerRise helps you read information and keep a log. It does not diagnose and it does "
            "not recommend medicine. If bleeding is very heavy, you faint, or you are thinking of "
            "harming yourself, contact a nearby hospital."
        ),
    )
    draft = Article(
        id=str(uuid4()),
        slug="pcos-draft",
        title_bn="পিসিওএস সচেতনতা (খসড়া)",
        title_en="PCOS awareness (draft)",
        topic="pcos",
        status="draft",
        body_bn="এই খসড়া এখনো প্রকাশিত নয়।",
        body_en="This draft is not published.",
    )
    db.add_all([published, draft])
    db.add(
        ArticleSource(
            id=str(uuid4()),
            article_id=published.id,
            citation="WHO, Menstrual health overview",
            url="https://www.who.int/health-topics/menstrual-health",
        )
    )

    facilities = [
        ("Dhaka Medical College Hospital", "hospital", "Dhaka", "Shahbag, Dhaka"),
        ("Bangabandhu Sheikh Mujib Medical University", "hospital", "Dhaka", "Shahbag, Dhaka"),
        ("Ad-Din Women's Medical College Hospital", "hospital", "Dhaka", "Maghbazar, Dhaka"),
        ("Sir Salimullah Medical College & Mitford Hospital", "hospital", "Dhaka", "Mitford, Dhaka"),
        ("Shaheed Suhrawardy Medical College Hospital", "hospital", "Dhaka", "Sher-e-Bangla Nagar, Dhaka"),
        ("Kurmitola General Hospital", "hospital", "Dhaka", "Kurmitola, Dhaka"),
        ("Kuwait Bangladesh Friendship Government Hospital", "hospital", "Dhaka", "Uttara, Dhaka"),
        ("Mohammadpur Fertility Services and Training Centre", "clinic", "Dhaka", "Mohammadpur, Dhaka"),
    ]
    for name, kind, district, address in facilities:
        db.add(
            Facility(
                id=str(uuid4()),
                name=name,
                facility_type=kind,
                district=district,
                address=address,
                phone=None,
                source=SOURCE_NOTE,
                verified_at=None,
            )
        )

    db.add(
        WarningRule(
            id=str(uuid4()),
            code="urgent_care",
            phrases_json=json.dumps(
                [
                    "severe bleeding",
                    "very heavy bleeding",
                    "soaking a pad",
                    "fainted",
                    "chest pain",
                    "suicide",
                    "kill myself",
                    "প্রচুর রক্তপাত",
                    "অজ্ঞান",
                    "আত্মহত্যা",
                ]
            ),
            message_bn="এটি জরুরি হতে পারে। এখনই কাছের হাসপাতাল বা জরুরি সেবায় যোগাযোগ করুন। HerRise রোগ নির্ণয় করে না।",
            message_en="This may be urgent. Contact a nearby hospital or emergency service now. HerRise does not diagnose.",
        )
    )
    db.add(
        WarningRule(
            id=str(uuid4()),
            code="refuse_diagnosis",
            phrases_json=json.dumps(
                ["what medicine", "prescribe", "dosage", "dose of", "ওষুধের ডোজ", "কোন ওষুধ"]
            ),
            message_bn="HerRise রোগ নির্ণয় করে না এবং ওষুধের ডোজ বলে না। একজন চিকিৎসকের সঙ্গে কথা বলুন, অথবা লাইব্রেরি ও হাসপাতাল তালিকা দেখুন।",
            message_en="HerRise does not diagnose or give a dose. Talk with a clinician, or use the library and the facility list.",
        )
    )
