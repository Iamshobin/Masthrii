from datetime import datetime, timezone

from sqlalchemy import JSON, ForeignKey, String, UniqueConstraint, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker

from app.core.config import DATABASE_URL

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {},
)
SessionLocal = sessionmaker(engine, expire_on_commit=False)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(200), unique=True)
    employeeId: Mapped[str] = mapped_column(String(40), unique=True)
    name: Mapped[str] = mapped_column(String(120))
    role: Mapped[str] = mapped_column(String(40))
    passwordHash: Mapped[str] = mapped_column(String(200))


class Project(Base):
    __tablename__ = "projects"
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

    __table_args__ = (UniqueConstraint("userId", "clientId"),)
    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    projectId: Mapped[str] = mapped_column(ForeignKey("projects.id"), index=True)
    userId: Mapped[int] = mapped_column(ForeignKey("users.id"))
    clientId: Mapped[str | None] = mapped_column(String(100))
    createdAt: Mapped[str] = mapped_column(default=now_iso)


class DailyLog(Record, Base):
    __tablename__ = "daily_logs"
    summary: Mapped[str]
    progressPercent: Mapped[float | None]
    workersCount: Mapped[int | None]
    completedCount: Mapped[int | None]
    totalCount: Mapped[int | None]
    photoUri: Mapped[str | None]
    site: Mapped[str | None]


class QualityIssue(Record, Base):
    __tablename__ = "quality_issues"
    zone: Mapped[str]
    title: Mapped[str]
    severity: Mapped[str]
    notes: Mapped[str]
    photoUri: Mapped[str | None]
    status: Mapped[str] = mapped_column(default="OPEN")
    resolvedAt: Mapped[str | None]


class Recovery(Record, Base):
    __tablename__ = "recoveries"
    delayDays: Mapped[float]
    recoveryDays: Mapped[float]
    appliedCount: Mapped[int]
    strategy: Mapped[str]
    actions: Mapped[list] = mapped_column(JSON, default=list)
