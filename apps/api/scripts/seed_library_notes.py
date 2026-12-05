"""Create or refresh published teaching notes in the account database.

Run from apps/api:
  .\\.venv\\Scripts\\python -m scripts.seed_library_notes
"""

from app.account_db import open_account_session
from app.services.library_seed import seed_teaching_notes


def main() -> None:
    db = open_account_session()
    try:
        result = seed_teaching_notes(db)
        print(result)
    finally:
        db.close()


if __name__ == "__main__":
    main()
