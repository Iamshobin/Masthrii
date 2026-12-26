"""Rule-based planning. These are rough heuristics, not a trained model and not
validated engineering norms; have a civil engineer tune the constants."""
from datetime import datetime, timezone
from math import ceil

from sqlalchemy.orm import Session

from app.db import DailyLog, Project, QualityIssue, Recovery

# name, start % of duration, length % of duration
STAGES = [("Foundation", 0, 17), ("Structure", 17, 17), ("Masonry", 34, 17),
          ("Finishing", 51, 31), ("Handover", 82, 18)]
# share of the total workforce by trade
TRADES = {"Mason": 0.30, "Helper": 0.45, "Carpenter": 0.17, "Electrician": 0.08}
PERSON_DAYS_PER_SQFT = 0.6
WORKING_DAYS_PER_MONTH = 26


def required_workers(project: Project) -> int:
    days = project.monthsNum * WORKING_DAYS_PER_MONTH
    return max(1, ceil(project.areaNum * PERSON_DAYS_PER_SQFT / days))


def elapsed_fraction(project: Project) -> float:
    start = datetime.fromisoformat(project.createdAt)
    days = (datetime.now(timezone.utc) - start).total_seconds() / 86400
    return min(1.0, max(0.0, days / (project.monthsNum * 30.4)))


def latest(db: Session, project_id: str, field) -> DailyLog | None:
    return (db.query(DailyLog).filter(DailyLog.projectId == project_id, field.is_not(None))
            .order_by(DailyLog.createdAt.desc()).first())


def schedule(db: Session, project: Project) -> dict:
    total_days = round(project.monthsNum * 30.4)
    log = latest(db, project.id, DailyLog.progressPercent)
    progress = log.progressPercent if log else 0
    stages = []
    for name, start, length in STAGES:
        status = ("Completed" if progress >= start + length
                  else "In Progress" if progress > start else "Planned")
        stages.append({"name": name, "start": start, "duration": length, "status": status,
                       "startDay": round(total_days * start / 100),
                       "durationDays": round(total_days * length / 100)})
    crew = latest(db, project.id, DailyLog.workersCount)
    total = required_workers(project)
    share = min(1, crew.workersCount / total) if crew else None
    manpower = [{"name": trade, "required": max(1, round(total * part)),
                 # estimated from the headcount; logs do not record trades
                 "current": None if share is None else round(max(1, round(total * part)) * share)}
                for trade, part in TRADES.items()]
    return {"projectId": project.id, "locked": project.scheduleLocked, "totalDays": total_days,
            "stages": stages, "manpower": manpower}


def delay_risk(db: Session, project: Project) -> dict:
    total_days = project.monthsNum * 30.4
    log = latest(db, project.id, DailyLog.progressPercent)
    crew = latest(db, project.id, DailyLog.workersCount)
    factors, actions = [], []

    slip = 0.0
    if log:
        gap = max(0.0, elapsed_fraction(project) * 100 - log.progressPercent)
        slip = gap / 100 * total_days
        if gap:
            factors.append({"id": "progress", "label": "Progress behind linear plan",
                            "pct": min(100, round(gap * 4))})
            actions.append({"id": "parallel", "title": "Overlap the next stage with current work",
                            "days": round(slip * 0.4, 1)})
    need = required_workers(project)
    if crew and crew.workersCount < need:
        short = round((need - crew.workersCount) / need * 100)
        factors.append({"id": "crew", "label": f"Crew short by {short}%", "pct": short})
        actions.append({"id": "crew", "title": f"Add {need - crew.workersCount} workers",
                        "days": round(slip * 0.4, 1)})
    high = db.query(QualityIssue).filter(
        QualityIssue.projectId == project.id, QualityIssue.severity == "High",
        QualityIssue.status != "RESOLVED").count()
    if high:
        factors.append({"id": "quality", "label": f"{high} open high-severity issue(s)",
                        "pct": min(100, high * 25)})
        actions.append({"id": "rework", "title": "Close high-severity defects before follow-on work",
                        "days": min(high * 1.0, round(slip * 0.2, 1))})

    recovered = sum(r.recoveryDays for r in
                    db.query(Recovery).filter_by(projectId=project.id))
    remaining = max(0.0, slip - recovered)
    level = "High" if remaining > 7 else "Medium" if remaining > 0 or high else "Low"
    return {"projectId": project.id, "hasProgressData": log is not None,
            "slipDays": round(slip, 1), "plannedRecoveryDays": round(recovered, 1),
            "remainingSlipDays": round(remaining, 1), "riskLevel": level,
            "factors": factors, "actions": actions}
