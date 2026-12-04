import re
from pathlib import Path

MIGRATIONS = Path(__file__).resolve().parents[3] / "supabase" / "migrations"


def _all_sql() -> str:
    return "\n".join(path.read_text(encoding="utf-8").lower() for path in sorted(MIGRATIONS.glob("*.sql")))


def test_every_public_table_has_row_level_security():
    sql = _all_sql()
    created = set(re.findall(r"create table (?:if not exists )?public\.(\w+)", sql))
    assert created, "no tables found; the migration path may have moved"
    unprotected = {
        table
        for table in created
        if not re.search(rf"alter table (?:only )?public\.{table}\s+enable row level security", sql)
    }
    assert not unprotected, f"tables without RLS: {sorted(unprotected)}"
