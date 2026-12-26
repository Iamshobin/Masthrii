from uuid import uuid4
from fastapi import APIRouter
from app.schemas.models import QualityInspectRequest, QualityIssue
from app.store.memory_db import db

router = APIRouter(prefix="/quality", tags=["quality"])


@router.get("/issues", response_model=list[QualityIssue])
def list_issues(projectId: str | None = None) -> list[QualityIssue]:
    if not projectId:
        return db.quality_issues
    return [issue for issue in db.quality_issues if issue.projectId == projectId]


@router.post("/inspect", response_model=dict)
def inspect_photo(payload: QualityInspectRequest) -> dict:
    # Stub for CV/defect model inference; swap in your detector later
    detected_defects = (
        ["Honeycombing / surface void"] if payload.severity != "Low" else []
    )
    confidence = 0.91 if detected_defects else 0.96

    created_issue: QualityIssue | None = None
    if payload.flagIssue:
        created_issue = QualityIssue(
            id=f"qa-{uuid4().hex[:8]}",
            projectId=payload.projectId,
            projectName=payload.projectName,
            zone=payload.zone,
            severity=payload.severity,
            notes=payload.notes or "Flagged during site quality inspection.",
            photoUri=payload.photoUri,
        )
        db.quality_issues.insert(0, created_issue)

    return {
        "passed": len(detected_defects) == 0,
        "confidence": confidence,
        "detectedDefects": detected_defects,
        "issue": created_issue,
    }