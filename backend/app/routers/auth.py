import re
from fastapi import APIRouter
from app.schemas.models import AuthResponse, LoginRequest, SessionUser

router = APIRouter(prefix="/auth", tags=["auth"])


def _derive_name(email: str) -> str:
    lower = email.strip().lower()
    if lower.startswith("arjun"):
        return "Arjun Menon"
    local = lower.split("@")[0] if "@" in lower else lower
    cleaned = re.sub(r"[._-]+", " ", local).strip()
    return cleaned.title() if cleaned else "Measthri User"


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest) -> AuthResponse:
    email = payload.email.strip().lower()
    user = SessionUser(
        role=payload.role,
        email=email,
        name=_derive_name(email),
    )
    # Replace with signed JWT / session store in production
    token = f"dev-token-{abs(hash(email)) % 10**8}"
    return AuthResponse(token=token, user=user)