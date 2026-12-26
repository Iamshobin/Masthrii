from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import API_PREFIX, APP_NAME, CORS_ORIGINS
from app.routers import auth, daily_logs, projects, quality, recovery, reports

app = FastAPI(title=APP_NAME, version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": APP_NAME}


app.include_router(auth.router, prefix=API_PREFIX)
app.include_router(projects.router, prefix=API_PREFIX)
app.include_router(daily_logs.router, prefix=API_PREFIX)
app.include_router(quality.router, prefix=API_PREFIX)
app.include_router(recovery.router, prefix=API_PREFIX)
app.include_router(reports.router, prefix=API_PREFIX)