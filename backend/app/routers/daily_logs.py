from fastapi import APIRouter

from app.db import DailyLog
from app.deps import DB, CurrentUser
from app.schemas.models import DailyLogCreate, DailyLogOut
from app.services import records

router = APIRouter(prefix="/daily-logs", tags=["daily-logs"])


@router.get("", response_model=list[DailyLogOut])
def list_daily_logs(db: DB, _: CurrentUser, projectId: str | None = None):
    query = db.query(DailyLog)
    if projectId:
        query = query.filter_by(projectId=projectId)
    return query.order_by(DailyLog.createdAt.desc()).all()


@router.post("", response_model=DailyLogOut, status_code=201)
def create_daily_log(payload: DailyLogCreate, db: DB, user: CurrentUser):
    return records.create_log(db, user, payload)
