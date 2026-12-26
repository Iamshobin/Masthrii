from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, HTTPException, UploadFile
from fastapi.responses import FileResponse

from app.core.config import API_PREFIX, MAX_UPLOAD_BYTES, UPLOAD_DIR
from app.db import QualityIssue, now_iso
from app.deps import DB, CurrentUser, Manager
from app.schemas.models import IssueCreate, IssueOut, IssueUpdate
from app.services import records

router = APIRouter(tags=["quality"])


def image_extension(data: bytes) -> str | None:
    if data.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return ".webp"
    return None


@router.post("/photos", status_code=201)
def upload_photo(file: UploadFile, _: CurrentUser):
    data = file.file.read(MAX_UPLOAD_BYTES + 1)
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(413, "Photo is larger than 8 MB")
    extension = image_extension(data)
    if not extension:
        raise HTTPException(415, "Upload a JPEG, PNG or WebP image")
    name = f"{uuid4().hex}{extension}"
    Path(UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
    (Path(UPLOAD_DIR) / name).write_bytes(data)
    return {"photoUri": f"{API_PREFIX}/photos/{name}"}


@router.get("/photos/{name}")
def get_photo(name: str, _: CurrentUser):
    path = Path(UPLOAD_DIR) / Path(name).name
    if not path.is_file():
        raise HTTPException(404, "Photo not found")
    return FileResponse(path)


@router.get("/quality/issues", response_model=list[IssueOut])
def list_issues(db: DB, _: CurrentUser, projectId: str | None = None, status: str | None = None):
    query = db.query(QualityIssue)
    if projectId:
        query = query.filter_by(projectId=projectId)
    if status:
        query = query.filter_by(status=status)
    return query.order_by(QualityIssue.createdAt.desc()).all()


@router.post("/quality/issues", response_model=IssueOut, status_code=201)
def create_issue(payload: IssueCreate, db: DB, user: CurrentUser):
    return records.create_issue(db, user, payload)


@router.patch("/quality/issues/{issue_id}", response_model=IssueOut)
def update_issue(issue_id: str, payload: IssueUpdate, db: DB, _: Manager):
    issue = db.get(QualityIssue, issue_id)
    if not issue:
        raise HTTPException(404, "Issue not found")
    issue.status = payload.status
    issue.resolvedAt = now_iso() if payload.status == "RESOLVED" else None
    db.commit()
    return issue
