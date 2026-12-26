from fastapi import APIRouter
from app.schemas.models import SyncQueueRequest
from app.store.memory_db import db

router = APIRouter(tags=["reports"])


@router.get("/reports/summary")
def reports_summary(projectId: str = "default-1") -> dict:
    logs = [l for l in db.daily_logs if l.projectId == projectId]
    issues = [q for q in db.quality_issues if q.projectId == projectId]
    recovery = db.recoveries.get(projectId)
    efficiency = min(
        99,
        94 + (round(recovery.recoveryDays * 0.4) if recovery else 0),
    )

    return {
        "projectId": projectId,
        "activeSites": len(db.projects),
        "dailyLogsCount": len(logs),
        "flaggedCount": len(issues),
        "inspectionsTotal": 12 + len(issues) + len(logs),
        "efficiency": efficiency,
        "lastRecovery": recovery,
    }


@router.post("/sync/queue")
def sync_offline_queue(payload: SyncQueueRequest) -> dict:
    synced_ids: list[str] = []
    for item in payload.items:
        p = item.payload or {}
        if item.type == "DAILY_LOG":
            from uuid import uuid4
            from app.schemas.models import DailyLog

            db.daily_logs.insert(
                0,
                DailyLog(
                    id=p.get("id") or f"log-{uuid4().hex[:8]}",
                    projectId=p.get("projectId") or "default-1",
                    projectName=p.get("projectName") or "Riverside Apartments",
                    summary=p.get("summary") or "Synced offline log",
                    progressPercent=p.get("progressPercent"),
                    photoUri=p.get("photoUri"),
                    clientId=item.id,
                ),
            )
            synced_ids.append(item.id)
        elif item.type == "QUALITY_FLAG":
            from uuid import uuid4
            from app.schemas.models import QualityIssue

            db.quality_issues.insert(
                0,
                QualityIssue(
                    id=p.get("id") or f"qa-{uuid4().hex[:8]}",
                    projectId=p.get("projectId") or "default-1",
                    projectName=p.get("projectName") or "Riverside Apartments",
                    zone=p.get("zone") or "Site Zone",
                    severity=p.get("severity") or "Medium",
                    notes=p.get("notes") or "Synced offline quality flag",
                    photoUri=p.get("photoUri"),
                ),
            )
            synced_ids.append(item.id)

    return {"syncedIds": synced_ids, "count": len(synced_ids)}