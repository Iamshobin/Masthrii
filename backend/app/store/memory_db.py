from app.schemas.models import DailyLog, Project, QualityIssue, RecoveryPlan

DEFAULT_PROJECT = Project(
    id="default-1",
    projectName="Riverside Apartments",
    buildingType="Residential G+4 Apartments",
    area="24000",
    areaNum=24000,
    floors=5,
    months="12",
    monthsNum=12,
    location="Thrissur, Kerala",
)


class MemoryDB:
    def __init__(self) -> None:
        self.projects: dict[str, Project] = {DEFAULT_PROJECT.id: DEFAULT_PROJECT}
        self.daily_logs: list[DailyLog] = []
        self.quality_issues: list[QualityIssue] = []
        self.recoveries: dict[str, RecoveryPlan] = {}


db = MemoryDB()