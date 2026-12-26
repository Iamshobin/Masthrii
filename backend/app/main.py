from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import API_PREFIX, APP_ENV, APP_NAME, CORS_ORIGINS
from app.routers import auth, daily_logs, projects, quality, recovery, reports
from app.seed import init_db


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db(demo=APP_ENV == "development")
    yield


app = FastAPI(title=APP_NAME, version="1.0.0", lifespan=lifespan)
# Auth uses the Authorization header, so cookies/credentials are not needed.
app.add_middleware(CORSMiddleware, allow_origins=CORS_ORIGINS,
                   allow_methods=["*"], allow_headers=["*"])


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": APP_NAME}


for module in (auth, projects, daily_logs, quality, recovery, reports):
    app.include_router(module.router, prefix=API_PREFIX)
