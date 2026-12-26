from typing import Annotated

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.security import read_token
from app.db import Project, SessionLocal, User

bearer = HTTPBearer(auto_error=False)


def get_db():
    with SessionLocal() as session:
        yield session


DB = Annotated[Session, Depends(get_db)]


def current_user(
    db: DB, creds: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]
) -> User:
    try:
        user = db.get(User, read_token(creds.credentials)) if creds else None
    except (jwt.PyJWTError, KeyError, ValueError):
        user = None
    if not user:
        raise HTTPException(401, "Sign in required", {"WWW-Authenticate": "Bearer"})
    return user


CurrentUser = Annotated[User, Depends(current_user)]


def require_manager(user: CurrentUser) -> User:
    if user.role != "Project Manager":
        raise HTTPException(403, "Project Manager role required")
    return user


Manager = Annotated[User, Depends(require_manager)]


def get_project(db: Session, project_id: str) -> Project:
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(404, "Project not found")
    return project


def resolve_project(db: Session, project_id: str | None, name: str | None) -> Project:
    """Find a project by ID, else by name (the app's screens often send only the name)."""
    wanted = (name or "").strip().lower()
    project = db.get(Project, project_id) if project_id else None
    if project and (not wanted or project.projectName.lower() == wanted):
        return project
    if wanted:
        for candidate in db.query(Project):
            if candidate.projectName.lower() == wanted:
                return candidate
    elif not project_id:
        return get_project(db, "default-1")
    raise HTTPException(404, "Project not found")
