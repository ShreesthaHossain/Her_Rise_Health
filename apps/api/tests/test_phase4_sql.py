from pathlib import Path


def test_phase4_migration_is_private_and_seeds_only_the_national_helpline():
    raw = Path(__file__).resolve().parents[3].joinpath("supabase/migrations/20261125230000_phase4_education.sql").read_text(encoding="utf-8").lower()
    # Check statements only. Comments may name what is deliberately left out.
    sql = "\n".join(line.split("--", 1)[0] for line in raw.splitlines())
    for table in (
        "knowledge_documents",
        "knowledge_chunks",
        "health_articles",
        "healthcare_providers",
        "chat_conversations",
        "chat_messages",
        "chat_citations",
        "safety_events",
        "article_bookmarks",
    ):
        assert f"alter table public.{table} enable row level security" in sql
    assert "auth.uid() = user_id" in sql
    assert "review_status = 'published'" in sql
    assert "verification_status = 'verified'" in sql
    assert "embedding jsonb" in sql
    assert "vector(" not in sql
    # The only provider row the migration may insert is the DGHS 16263 helpline.
    # Clinics and named doctors are loaded by scripts/seed_dhaka_care.py instead.
    assert sql.count("insert into public.healthcare_providers") == 1
    assert "'16263'" in sql
    assert "where phone = '16263'" in sql
    assert "insert into public.health_articles" not in sql
    assert "medical_reviewer" in sql
    assert "ai_education" in sql
    assert "rating" not in sql
    assert "password" not in sql
