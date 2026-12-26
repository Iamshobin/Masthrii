from uuid import uuid4

from fastapi import APIRouter, HTTPException

from app.db import Recovery
from app.deps import DB, CurrentUser, resolve_project
from app.schemas.models import RecoveryOut, RecoveryRequest
from app.services import planning, records

router = APIRouter(prefix="/recovery", tags=["recovery"])


@router.post("/plan", response_model=RecoveryOut, status_code=201)
def apply_plan(payload: RecoveryRequest, db: DB, user: CurrentUser):
    if found := records.existing(db, Recovery, user, payload.clientId):
        return found
    project = resolve_project(db, payload.projectId, payload.projectName)
    risk = planning.delay_risk(db, project)
    delay = payload.delayDays
    if delay is None:
        delay = (payload.recoveryDays or 0) + payload.remainingSlip \
            if payload.remainingSlip is not None else risk["remainingSlipDays"]
    recovered, count, titles = payload.recoveryDays, payload.appliedCount, []
    if payload.actionIds:
        known = {a["id"]: a for a in risk["actions"]}
        ids = set(payload.actionIds)
        if not ids <= known.keys():
            raise HTTPException(422, "Unknown action for this project")
        titles = [known[i]["title"] for i in ids]
        recovered = min(delay, sum(known[i]["days"] for i in ids))
        count = len(ids)
    if recovered is None:
        raise HTTPException(422, "Provide actionIds or recoveryDays")
    plan = Recovery(
        id=f"rec-{uuid4().hex[:12]}", userId=user.id, projectId=project.id,
        clientId=payload.clientId, delayDays=delay, recoveryDays=recovered,
        appliedCount=count, actions=titles,
        strategy=payload.strategy or "; ".join(titles) or "Actions selected on site",
    )
    db.add(plan)
    db.commit()
    return plan


@router.get("", response_model=list[RecoveryOut])
def list_plans(db: DB, _: CurrentUser, projectId: str | None = None):
    query = db.query(Recovery)
    if projectId:
        query = query.filter_by(projectId=projectId)
    return query.order_by(Recovery.createdAt.desc()).all()
