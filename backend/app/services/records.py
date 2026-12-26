"""Record creation shared by the REST routes and the offline sync endpoint."""
from uuid import uuid4

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.db import DailyLog, QualityIssue, User
from app.deps import resolve_project
from app.schemas.models import DailyLogCreate, IssueCreate


def existing(db: Session, model, user: User, client_id: str | None):
    if not client_id:
        return None
    return db.query(model).filter_by(userId=user.id, clientId=client_id).first()


def create_log(db: Session, user: User, data: DailyLogCreate) -> DailyLog:
    if found := existing(db, DailyLog, user, data.clientId):
        return found
    project = resolve_project(db, data.projectId, data.projectName)
    summary = (data.summary or data.note or "").strip()
    if not summary and data.totalCount is not None:
        summary = f"Completed {data.completedCount or 0} of {data.totalCount} tasks"
    if not summary:
        raise HTTPException(422, "A summary, note or task count is required")
    entry = DailyLog(
        id=f"log-{uuid4().hex[:12]}", userId=user.id, projectId=project.id,
        summary=summary, photoUri=data.photoUri or data.latestUri,
        **data.model_dump(include={"clientId", "site", "progressPercent", "workersCount",
                                   "completedCount", "totalCount"}),
    )
    db.add(entry)
    db.commit()
    return entry


def create_issue(db: Session, user: User, data: IssueCreate) -> QualityIssue:
    if found := existing(db, QualityIssue, user, data.clientId):
        return found
    project = resolve_project(db, data.projectId, data.projectName)
    issue = QualityIssue(
        id=f"qa-{uuid4().hex[:12]}", userId=user.id, projectId=project.id,
        clientId=data.clientId, zone=data.zone or data.panelLabel or "Site zone",
        title=data.issueTitle or "Quality issue", severity=data.severity,
        notes=data.notes, photoUri=data.photoUri,
    )
    db.add(issue)
    db.commit()
    return issue
