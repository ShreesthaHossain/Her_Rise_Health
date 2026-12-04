"""Publish the teaching notes as library articles in Postgres. Skips a note that is already stored.

Run from apps/api after the migrations:  .venv/Scripts/python.exe -m scripts.seed_library
"""

from app.account_db import open_account_session
from app.services.library_seed import seed_teaching_notes


def main() -> None:
    db = open_account_session()
    try:
        result = seed_teaching_notes(db)
    finally:
        db.close()
    print(f"created {result['created']}, skipped {result['skipped']}, notes {result['notes']}")


if __name__ == "__main__":
    main()
