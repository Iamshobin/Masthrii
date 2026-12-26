from uuid import uuid4
from fastapi import APIRouter, HTTPException
from app.schemas.models import Project, ProjectCreate
from app.store.memory_db import db

router = APIRouter(prefix="/projects", tags=["projects"])


@router.get("", response_model=list[Project])
def list_projects() -> list[Project]:
    return list(db.projects.values())


@router.get("/{project_id}", response_model=Project)
def get_project(project_id: str) -> Project:
    project = db.projects.get(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.post("", response_model=Project, status_code=201)
def create_project(payload: ProjectCreate) -> Project:
    project = Project(id=f"proj-{uuid4().hex[:8]}", **payload.model_dump())
    db.projects[project.id] = project
    return project