"""Widen support_requests.kind to include general_inquiry."""

from sqlalchemy import text

from app.account_db import account_engine


def main() -> None:
    engine = account_engine()
    with engine.begin() as connection:
        connection.execute(text("alter table public.support_requests drop constraint if exists support_requests_kind_check"))
        connection.execute(
            text(
                "alter table public.support_requests add constraint support_requests_kind_check "
                "check (kind in ('subscription_interest','partnership_inquiry','organization_program','general_inquiry'))"
            )
        )
    print("migration_ok")


if __name__ == "__main__":
    main()
