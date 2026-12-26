from uuid import uuid4
from fastapi import APIRouter
from app.schemas.models import DailyLog, DailyLogCreate
from app.store.memory_db import db

router = APIRouter(prefix="/daily-logs", tags=["daily-logs"])


@router.get("", response_model=list[DailyLog])
def list_daily_logs(projectId: str | None = None) -> list[DailyLog]:
    if not projectId:
        return db.daily_logs
    return [log for log in db.daily_logs if log.projectId == projectId]


@router.post("", response_model=DailyLog, status_code=201)
def create_daily_log(payload: DailyLogCreate) -> DailyLog:
    entry = DailyLog(id=f"log-{uuid4().hex[:8]}", **payload.model_dump())
    db.daily_logs.insert(0, entry)
    return entry