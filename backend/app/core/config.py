import os
import secrets

from dotenv import load_dotenv

load_dotenv()

APP_NAME = "Measthri API"
APP_ENV = os.getenv("APP_ENV", "development")
API_PREFIX = os.getenv("API_PREFIX", "/api/v1")
CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "*").split(",") if o.strip()]
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./measthri.db")
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
TOKEN_HOURS = int(os.getenv("TOKEN_HOURS", "168"))
MAX_UPLOAD_BYTES = 8 * 1024 * 1024

JWT_SECRET = os.getenv("JWT_SECRET", "")
if len(JWT_SECRET) < 32:
    if APP_ENV != "development":
        raise RuntimeError("Set JWT_SECRET (32+ characters) outside development")
    # Random per start: development tokens expire when the server restarts.
    JWT_SECRET = secrets.token_hex(32)
