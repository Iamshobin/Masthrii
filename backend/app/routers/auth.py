from fastapi import APIRouter, HTTPException
from sqlalchemy import func, or_

from app.core.security import create_token, hash_password, verify_password
from app.db import User
from app.deps import DB, CurrentUser, Manager
from app.schemas.models import AuthResponse, LoginRequest, UserCreate, UserOut

router = APIRouter(tags=["auth"])
DUMMY_HASH = hash_password("not-a-real-password")


@router.post("/auth/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: DB):
    key = payload.email.strip().lower()
    user = db.query(User).filter(
        or_(User.email == key, func.lower(User.employeeId) == key)).first()
    ok = verify_password(payload.password.strip(), user.passwordHash if user else DUMMY_HASH)
    if not (user and ok):
        raise HTTPException(401, "Incorrect email/employee ID or password")
    return {"token": create_token(user.id), "user": user}


@router.get("/auth/me", response_model=UserOut)
def me(user: CurrentUser):
    return user


@router.post("/users", response_model=UserOut, status_code=201)
def create_user(payload: UserCreate, db: DB, _: Manager):
    email = payload.email.strip().lower()
    if db.query(User).filter(
            or_(User.email == email, User.employeeId == payload.employeeId)).first():
        raise HTTPException(409, "Email or employee ID already exists")
    user = User(email=email, employeeId=payload.employeeId, name=payload.name,
                role=payload.role, passwordHash=hash_password(payload.password.strip()))
    db.add(user)
    db.commit()
    return user
