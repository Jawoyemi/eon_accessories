"""Grant admin access to an existing account from a trusted shell."""

import argparse

from app.database import SessionLocal
from app.models.user import User


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("email", help="Email address of the existing account")
    args = parser.parse_args()

    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == args.email.strip()).first()
        if user is None:
            raise SystemExit("No account found for that email. Sign up first, then retry.")
        if user.is_admin:
            print(f"{user.email} is already an admin.")
            return

        user.is_admin = True
        db.commit()
        print(f"Admin access granted to {user.email}.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
