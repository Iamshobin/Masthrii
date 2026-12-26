from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException

from app.db import DailyLog, Project, QualityIssue, Recovery
from app.deps import DB, Manager, current_user, get_project
from app.schemas.models import ProjectCreate, ProjectOut
from app.services import planning

router = APIRouter(prefix="/projects", tags=["projects"], dependencies=[Depends(current_user)])


@router.get("", response_model=list[ProjectOut])
def list_projects(db: DB):
    return db.query(Project).order_by(Project.createdAt).all()


@router.post("", response_model=ProjectOut, status_code=201)
def create_project(payload: ProjectCreate, db: DB):
    project = Project(id=f"proj-{uuid4().hex[:12]}", **payload.model_dump())
    db.add(project)
    db.commit()
    return project


@router.get("/{project_id}", response_model=ProjectOut)
def read_project(project_id: str, db: DB):
    return get_project(db, project_id)


@router.put("/{project_id}", response_model=ProjectOut)
def update_project(project_id: str, payload: ProjectCreate, db: DB):
    project = get_project(db, project_id)
    if project.scheduleLocked:
        raise HTTPException(409, "Unlock the schedule before editing the project")
    for key, value in payload.model_dump().items():
        setattr(project, key, value)
    db.commit()
    return project


@router.delete("/{project_id}", status_code=204)
def delete_project(project_id: str, db: DB, _: Manager):
    project = get_project(db, project_id)
    for model in (DailyLog, QualityIssue, Recovery):
        db.query(model).filter_by(projectId=project_id).delete()
    db.delete(project)
    db.commit()


@router.get("/{project_id}/schedule")
def read_schedule(project_id: str, db: DB):
    return planning.schedule(db, get_project(db, project_id))


@router.put("/{project_id}/schedule/lock")
def lock_schedule(project_id: str, locked: bool, db: DB, _: Manager):
    get_project(db, project_id).scheduleLocked = locked
    db.commit()
    return {"projectId": project_id, "locked": locked}


@router.get("/{project_id}/delay-risk")
def read_delay_risk(project_id: str, db: DB):
    return planning.delay_risk(db, get_project(db, project_id))
