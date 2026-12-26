import os
import tempfile

tmp = tempfile.mkdtemp()
os.environ.update(DATABASE_URL=f"sqlite:///{tmp}/test.db", UPLOAD_DIR=f"{tmp}/up",
                  APP_ENV="development")

import pytest
from fastapi.testclient import TestClient

from app.main import app

API = "/api/v1"


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def auth(client, email="arjun@measthri.com"):
    r = client.post(f"{API}/auth/login", json={"email": email, "password": "measthri123"})
    assert r.status_code == 200
    return {"Authorization": f"Bearer {r.json()['token']}"}


def test_auth_required_and_wrong_password(client):
    assert client.get(f"{API}/projects").status_code == 401
    bad = {"email": "arjun@measthri.com", "password": "nope"}
    assert client.post(f"{API}/auth/login", json=bad).status_code == 401


def test_project_from_app_payload(client):
    h = auth(client)
    body = {"id": "123", "projectName": "Lakeview", "area": "15,200", "floors": 2,
            "months": "8", "location": "Kochi"}
    r = client.post(f"{API}/projects", json=body, headers=h)
    assert r.status_code == 201 and r.json()["areaNum"] == 15200
    pid = r.json()["id"]
    assert len(client.get(f"{API}/projects/{pid}/schedule", headers=h).json()["stages"]) == 5


def test_sync_is_idempotent_and_reports_failures(client):
    h = auth(client)
    items = [
        {"id": "a", "type": "DAILY_LOG", "payload": {
            "projectName": "Riverside Apartments", "completedCount": 2, "totalCount": 4}},
        {"id": "b", "type": "daily_log", "payload": {"projectId": "default-1", "note": "Slab"}},
        {"id": "c", "type": "QUALITY_FLAG", "payload": {"severity": "High", "issueTitle": "Crack"}},
        {"id": "d", "type": "DAILY_LOG", "payload": {"projectName": "No such site", "note": "x"}},
    ]
    for _ in range(2):
        r = client.post(f"{API}/sync/queue", json={"items": items}, headers=h).json()
        assert r["syncedIds"] == ["a", "b", "c"] and r["failed"][0]["id"] == "d"
    assert len(client.get(f"{API}/daily-logs?projectId=default-1", headers=h).json()) == 2
    summary = client.get(f"{API}/reports/summary", headers=h).json()
    assert summary["flaggedCount"] == 1


def test_roles(client):
    engineer = auth(client, "engineer@measthri.com")
    assert client.delete(f"{API}/projects/default-1", headers=engineer).status_code == 403


def test_recovery_and_dashboard(client):
    h = auth(client)
    r = client.post(f"{API}/recovery/plan", headers=h, json={
        "projectName": "Riverside Apartments", "appliedCount": 2,
        "recoveryDays": 8.5, "remainingSlip": 3.5})
    assert r.status_code == 201 and r.json()["delayDays"] == 12
    assert client.get(f"{API}/dashboard", headers=h).status_code == 200


def test_photo_upload(client):
    h = auth(client)
    bad = client.post(f"{API}/photos", headers=h, files={"file": ("a.jpg", b"text")})
    assert bad.status_code == 415
    ok = client.post(f"{API}/photos", headers=h,
                     files={"file": ("a.jpg", b"\xff\xd8\xff123")})
    assert client.get(ok.json()["photoUri"], headers=h).status_code == 200


def test_database_rejects_bad_data(client):
    from sqlalchemy.exc import IntegrityError

    from app.db import DailyLog, SessionLocal

    for project, progress in (("missing", 10), ("default-1", 150)):
        with SessionLocal() as db, pytest.raises(IntegrityError):
            db.add(DailyLog(id="bad", projectId=project, userId=1, summary="x",
                            progressPercent=progress))
            db.commit()


def test_models_match_migrations(client):
    from alembic.autogenerate import compare_metadata
    from alembic.migration import MigrationContext

    from app.db import Base, engine

    with engine.connect() as connection:
        assert compare_metadata(MigrationContext.configure(connection), Base.metadata) == []
