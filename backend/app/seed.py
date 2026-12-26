from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import inspect

from app.core.security import hash_password
from app.db import Project, SessionLocal, User, engine

BACKEND = Path(__file__).resolve().parent.parent

DEMO_PASSWORD = "measthri123"


def init_db(demo: bool) -> None:
    tables = set(inspect(engine).get_table_names())
    if "users" in tables and "alembic_version" not in tables:
        raise RuntimeError("This database predates migrations. Back it up or delete it "
                           "(backend/measthri.db), then start again.")
    config = Config()
    config.set_main_option("script_location", str(BACKEND / "migrations"))
    command.upgrade(config, "head")
    with SessionLocal() as db:
        if not db.get(Project, "default-1"):
            db.add(Project(id="default-1", projectName="Riverside Apartments",
                           buildingType="Residential G+4 Apartments", areaNum=24000,
                           floors=5, monthsNum=12, location="Thrissur, Kerala"))
        if demo:
            # the names on the app's dashboard cards, so logs against them are accepted
            for pid, name, area, floors in (("demo-2", "Metro Office Block", 78500, 9),
                                            ("demo-3", "Lakeview Villas", 15200, 3)):
                if not db.get(Project, pid):
                    db.add(Project(id=pid, projectName=name, buildingType="Commercial Building"
                                   if pid == "demo-2" else "Residential Villas", areaNum=area,
                                   floors=floors, monthsNum=12, location="Kerala"))
        if demo and not db.query(User).first():
            for email, emp, name, role in (
                ("arjun@measthri.com", "EMP-2048", "Arjun Menon", "Project Manager"),
                ("engineer@measthri.com", "EMP-2049", "Site Engineer", "Site Engineer"),
            ):
                db.add(User(email=email, employeeId=emp, name=name, role=role,
                            passwordHash=hash_password(DEMO_PASSWORD)))
        db.commit()
