from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, computed_field, model_validator

Role = Literal["Project Manager", "Site Engineer"]
Severity = Literal["Low", "Medium", "High"]


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class LoginRequest(BaseModel):
    email: str = Field(min_length=3)  # email or employee ID
    password: str = Field(min_length=1, max_length=200)
    role: Role | None = None  # ignored: the stored role is authoritative


class UserCreate(BaseModel):
    email: str = Field(min_length=3, max_length=200)
    employeeId: str = Field(min_length=1, max_length=40)
    name: str = Field(min_length=1, max_length=120)
    role: Role
    password: str = Field(min_length=8, max_length=200)


class UserOut(ORM):
    email: str
    employeeId: str
    name: str
    role: Role


class AuthResponse(BaseModel):
    token: str
    user: UserOut


class ProjectCreate(BaseModel):
    projectName: str = Field(min_length=1, max_length=200)
    buildingType: str = "Residential G+4 Apartments"
    areaNum: int = Field(gt=0, le=100_000_000)
    floors: int = Field(ge=1, le=100)
    monthsNum: float = Field(gt=0, le=240)
    location: str = Field(min_length=1, max_length=200)

    @model_validator(mode="before")
    @classmethod
    def from_app_fields(cls, data: Any) -> Any:
        if isinstance(data, dict):
            data = dict(data)
            for text, number in (("area", "areaNum"), ("months", "monthsNum")):
                if number not in data and text in data:
                    data[number] = str(data[text]).replace(",", "")
        return data


class ProjectOut(ORM):
    id: str
    projectName: str
    buildingType: str
    areaNum: int
    floors: int
    monthsNum: float
    location: str
    scheduleLocked: bool
    createdAt: str

    @computed_field
    def area(self) -> str:
        return str(self.areaNum)

    @computed_field
    def months(self) -> str:
        return f"{self.monthsNum:g}"


class ProjectRef(BaseModel):
    projectId: str | None = None
    projectName: str | None = None
    clientId: str | None = Field(default=None, max_length=100)


class DailyLogCreate(ProjectRef):
    summary: str | None = Field(default=None, max_length=4000)
    note: str | None = Field(default=None, max_length=4000)
    site: str | None = None
    progressPercent: float | None = Field(default=None, ge=0, le=100)
    workersCount: int | None = Field(default=None, ge=0)
    completedCount: int | None = Field(default=None, ge=0)
    totalCount: int | None = Field(default=None, ge=0)
    photoUri: str | None = None
    latestUri: str | None = None


class DailyLogOut(ORM):
    id: str
    projectId: str
    clientId: str | None
    summary: str
    site: str | None
    progressPercent: float | None
    workersCount: int | None
    completedCount: int | None
    totalCount: int | None
    photoUri: str | None
    createdAt: str


class IssueCreate(ProjectRef):
    zone: str | None = None
    panelLabel: str | None = None
    issueTitle: str | None = Field(default=None, max_length=300)
    severity: Severity = "Medium"
    notes: str = Field(default="", max_length=4000)
    photoUri: str | None = None


class IssueUpdate(BaseModel):
    status: Literal["OPEN", "IN_REVIEW", "RESOLVED"]


class IssueOut(ORM):
    id: str
    projectId: str
    clientId: str | None
    zone: str
    title: str
    severity: str
    notes: str
    photoUri: str | None
    status: str
    createdAt: str
    resolvedAt: str | None


class RecoveryRequest(ProjectRef):
    actionIds: list[str] = []
    appliedCount: int = Field(default=1, ge=1, le=20)
    recoveryDays: float | None = Field(default=None, ge=0, le=365)
    delayDays: float | None = Field(default=None, ge=0, le=365)
    remainingSlip: float | None = Field(default=None, ge=0, le=365)
    strategy: str | None = None


class RecoveryOut(ORM):
    id: str
    projectId: str
    delayDays: float
    recoveryDays: float
    appliedCount: int
    strategy: str
    actions: list[str]
    createdAt: str


class SyncItem(BaseModel):
    id: str = Field(min_length=1, max_length=100)
    type: str
    payload: dict[str, Any]


class SyncRequest(BaseModel):
    items: list[SyncItem] = Field(max_length=200)
