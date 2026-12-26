from datetime import datetime, timezone

from sqlalchemy import (JSON, CheckConstraint, ForeignKey, Index, MetaData, String,
                        UniqueConstraint, create_engine, event)
from sqlalchemy.orm import (DeclarativeBase, Mapped, declared_attr, mapped_column,
                            sessionmaker)

from app.core.config import DATABASE_URL

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {},
)

if DATABASE_URL.startswith("sqlite"):
    @event.listens_for(engine, "connect")
    def enable_foreign_keys(connection, _):
        connection.execute("PRAGMA foreign_keys=ON")  # SQLite leaves them off by default


SessionLocal = sessionmaker(engine, expire_on_commit=False)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention={
        "ix": "ix_%(table_name)s_%(column_0_N_name)s",
        "uq": "uq_%(table_name)s_%(column_0_N_name)s",
        "ck": "ck_%(table_name)s_%(constraint_name)s",
        "fk": "fk_%(table_name)s_%(column_0_name)s",
        "pk": "pk_%(table_name)s",
    })


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint("role IN ('Project Manager', 'Site Engineer')", name="role"),
    )
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(200), unique=True)
    employeeId: Mapped[str] = mapped_column(String(40), unique=True)
    name: Mapped[str] = mapped_column(String(120))
    role: Mapped[str] = mapped_column(String(40))
    passwordHash: Mapped[str] = mapped_column(String(200))


class Project(Base):
    __tablename__ = "projects"
    __table_args__ = (
        CheckConstraint('"areaNum" > 0', name="area"),
        CheckConstraint("floors BETWEEN 1 AND 100", name="floors"),
        CheckConstraint('"monthsNum" > 0', name="months"),
    )
    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    projectName: Mapped[str] = mapped_column(String(200))
    buildingType: Mapped[str] = mapped_column(String(100))
    areaNum: Mapped[int]
    floors: Mapped[int]
    monthsNum: Mapped[float]
    location: Mapped[str] = mapped_column(String(200))
    scheduleLocked: Mapped[bool] = mapped_column(default=False)
    createdAt: Mapped[str] = mapped_column(default=now_iso)


class Record:
    """Columns shared by records that can arrive from the offline queue."""

    checks: tuple = ()

    @declared_attr.directive
    def __table_args__(cls):
        return (
            UniqueConstraint("userId", "clientId"),
            Index(None, "projectId", "createdAt"),
            *(CheckConstraint(sql, name=name) for name, sql in cls.checks),
        )

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    projectId: Mapped[str] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"))
    userId: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT"))
    clientId: Mapped[str | None] = mapped_column(String(100))
    createdAt: Mapped[str] = mapped_column(default=now_iso)


class DailyLog(Record, Base):
    __tablename__ = "daily_logs"
    checks = (
        ("progress", '"progressPercent" BETWEEN 0 AND 100'),
        ("workers", '"workersCount" >= 0'),
        ("tasks", '"completedCount" >= 0 AND "totalCount" >= 0'),
    )
    summary: Mapped[str]
    progressPercent: Mapped[float | None]
    workersCount: Mapped[int | None]
    completedCount: Mapped[int | None]
    totalCount: Mapped[int | None]
    photoUri: Mapped[str | None]
    site: Mapped[str | None]


class QualityIssue(Record, Base):
    __tablename__ = "quality_issues"
    checks = (
        ("severity", "severity IN ('Low', 'Medium', 'High')"),
        ("status", "status IN ('OPEN', 'IN_REVIEW', 'RESOLVED')"),
    )
    zone: Mapped[str]
    title: Mapped[str]
    severity: Mapped[str]
    notes: Mapped[str]
    photoUri: Mapped[str | None]
    status: Mapped[str] = mapped_column(default="OPEN")
    resolvedAt: Mapped[str | None]


class Recovery(Record, Base):
    __tablename__ = "recoveries"
    checks = (("days", '"delayDays" >= 0 AND "recoveryDays" >= 0'),)
    delayDays: Mapped[float]
    recoveryDays: Mapped[float]
    appliedCount: Mapped[int]
    strategy: Mapped[str]
    actions: Mapped[list] = mapped_column(JSON, default=list)
