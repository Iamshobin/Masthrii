# Measthri backend (FastAPI + SQLite)

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
pytest
```

API docs: http://localhost:8000/docs

Development demo accounts (password `measthri123`): `arjun@measthri.com` (Project Manager),
`engineer@measthri.com` (Site Engineer).

Production: set `APP_ENV=production`, a 32+ character `JWT_SECRET` and `CORS_ORIGINS`,
serve over HTTPS, then create accounts with `python -m app.create_user`.
Tables are created on start-up; there is no migration tool yet.

Point the app at the server with `EXPO_PUBLIC_API_URL=http://<your-LAN-IP>:8000/api/v1`.

## Not included
- Automatic defect detection: quality issues are recorded from what the user submits.
- Weather or material-stock forecasting.
- Login rate limiting, Google login and SSO.

Schedule, manpower and delay figures are rough rules in `app/services/planning.py`.
