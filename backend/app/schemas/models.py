from datetime import datetime, timezone
from typing import Any, Literal
from pydantic import BaseModel, Field


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


RoleType = Literal["Project Manager", "Site Engineer"]


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3)
    password: str = Field(..., min_length=1)
    role: RoleType = "Site Engineer"


class SessionUser(BaseModel):
    role: RoleType
    email: str
    name: str
    employeeId: str = "EMP-2048"
    loggedInAt: str = Field(default_factory=utc_now_iso)


class AuthResponse(BaseModel):
    token: str
    user: SessionUser


class ProjectCreate(BaseModel):
    projectName: str
    buildingType: str = "Residential G+4 Apartments"
    area: str = "24000"
    areaNum: int = 24000
    floors: int = 5
    months: str = "12"
    monthsNum: int = 12
    location: str = "Thrissur, Kerala"


class Project(ProjectCreate):
    id: str


class DailyLogCreate(BaseModel):
    projectId: str = "default-1"
    projectName: str = "Riverside Apartments"
    summary: str
    progressPercent: float | None = None
    photoUri: str | None = None
    clientId: str | None = None


class DailyLog(DailyLogCreate):
    id: str
    createdAt: str = Field(default_factory=utc_now_iso)


class QualityInspectRequest(BaseModel):
    projectId: str = "default-1"
    projectName: str = "Riverside Apartments"
    photoUri: str | None = None
    zone: str = "Slab / Beam"
    notes: str = ""
    severity: Literal["Low", "Medium", "High"] = "Medium"
    flagIssue: bool = True


class QualityIssue(BaseModel):
    id: str
    projectId: str
    projectName: str
    zone: str
    severity: str
    notes: str
    photoUri: str | None = None
    status: str = "OPEN"
    createdAt: str = Field(default_factory=utc_now_iso)


class RecoveryRequest(BaseModel):
    projectId: str = "default-1"
    projectName: str = "Riverside Apartments"
    delayDays: int = Field(default=6, ge=1, le=180)
    strategy: str = "Parallel curing + extra mason shift"


class RecoveryPlan(BaseModel):
    projectId: str
    projectName: str
    delayDays: int
    recoveryDays: int
    strategy: str
    appliedAt: str = Field(default_factory=utc_now_iso)


class SyncQueueItem(BaseModel):
    id: str
    type: Literal["DAILY_LOG", "QUALITY_FLAG"]
    createdAt: str
    payload: dict[str, Any]


class SyncQueueRequest(BaseModel):
    items: list[SyncQueueItem]