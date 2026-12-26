"""Create an account: python -m app.create_user"""
from getpass import getpass

from app.core.security import hash_password
from app.db import SessionLocal, User
from app.schemas.models import UserCreate
from app.seed import init_db


def main() -> None:
    init_db(demo=False)
    data = UserCreate(
        email=input("Email: ").strip().lower(), employeeId=input("Employee ID: ").strip(),
        name=input("Name: ").strip(), role=input("Role (Project Manager / Site Engineer): "),
        password=getpass("Password (8+ characters): ").strip(),
    )
    with SessionLocal() as db:
        db.add(User(**data.model_dump(exclude={"password"}),
                    passwordHash=hash_password(data.password)))
        db.commit()
    print("Account created")


if __name__ == "__main__":
    main()
