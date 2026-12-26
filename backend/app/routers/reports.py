from fastapi import APIRouter, HTTPException
from pydantic import ValidationError

from app.db import DailyLog, Project, QualityIssue, Recovery
from app.deps import DB, CurrentUser, get_project
from app.schemas.models import (DailyLogCreate, IssueCreate, ProjectOut, RecoveryOut,
                                SyncRequest)
from app.services import planning, records

router = APIRouter(tags=["reports"])


def project_stats(db, project: Project) -> dict:
    issues = db.query(QualityIssue).filter_by(projectId=project.id)
    total = issues.count()
    resolved = issues.filter(QualityIssue.status == "RESOLVED").count()
    log = planning.latest(db, project.id, DailyLog.progressPercent)
    risk = planning.delay_risk(db, project)
    return {
        "dailyLogsCount": db.query(DailyLog).filter_by(projectId=project.id).count(),
        "flaggedCount": total - resolved,
        "resolvedIssues": resolved,
        "totalIssues": total,
        "plannedPercent": round(planning.elapsed_fraction(project) * 100, 1),
        "actualPercent": log.progressPercent if log else None,
        "slipDays": risk["remainingSlipDays"],
        "riskLevel": risk["riskLevel"],
    }


@router.get("/dashboard")
def dashboard(db: DB, _: CurrentUser):
    projects = db.query(Project).order_by(Project.createdAt).all()
    rows = [{**ProjectOut.model_validate(p).model_dump(), **project_stats(db, p)}
            for p in projects]
    return {"activeSites": len(rows), "projects": rows}


@router.get("/reports/summary")
def reports_summary(db: DB, _: CurrentUser, projectId: str = "default-1"):
    project = get_project(db, projectId)
    last = (db.query(Recovery).filter_by(projectId=projectId)
            .order_by(Recovery.createdAt.desc()).first())
    return {
        "projectId": projectId,
        "activeSites": db.query(Project).count(),
        **project_stats(db, project),
        "lastRecovery": RecoveryOut.model_validate(last) if last else None,
    }


@router.post("/sync/queue")
def sync_queue(payload: SyncRequest, db: DB, user: CurrentUser):
    handlers = {"DAILY_LOG": (DailyLogCreate, records.create_log),
                "QUALITY_FLAG": (IssueCreate, records.create_issue)}
    synced, failed = [], []
    for item in payload.items:
        kind = handlers.get(item.type.upper())
        if not kind:
            failed.append({"id": item.id, "error": "Unknown item type"})
            continue
        schema, create = kind
        try:
            create(db, user, schema.model_validate({**item.payload, "clientId": item.id}))
            synced.append(item.id)
        except (ValidationError, HTTPException) as error:
            db.rollback()
            failed.append({"id": item.id,
                           "error": str(getattr(error, "detail", "Invalid payload"))})
    return {"syncedIds": synced, "count": len(synced), "failed": failed}
