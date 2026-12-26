# Measthri database

SQLite, stored at `backend/measthri.db`. It is created and upgraded when the backend starts.

| Table | Holds | Linked to |
|---|---|---|
| `users` | accounts, roles, password hashes | |
| `projects` | building details, schedule lock | |
| `daily_logs` | progress, workers, tasks | project, user |
| `quality_issues` | defects and their status | project, user |
| `recoveries` | applied delay recovery plans | project, user |

Deleting a project deletes its logs, issues and recovery plans. A user who has records
cannot be deleted. Schedules and delay risk are calculated, not stored.

- `schema.sql`: the current structure, for reference. Change `backend/app/db.py`, not this file.
- `backup.py`: `python database/backup.py`. Uploaded photos (`backend/uploads`) need copying separately.

## Changing the structure

```bash
cd backend
# edit app/db.py, then:
alembic revision --autogenerate -m "describe the change"
# review the new file in migrations/versions, then:
alembic upgrade head
```
