from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from core.database import get_db
from core.security import hash_password, verify_password
from core.rate_limit import check_rate_limit
from core.tokens import create_access_token, get_current_user

from models.user import User

from schemas.auth import (
    UserRegister,
    UserResponse,
    UserLogin,
    TokenResponse,
)


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=201
)
def register(
    data: UserRegister,
    request: Request,
    db: Session = Depends(get_db)
):
    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(client_ip)

    user = User(
        email=str(data.email).lower(),
        password_hash=hash_password(data.password)
    )

    db.add(user)

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    db.refresh(user)

    return user


DUMMY_PASSWORD_HASH = hash_password("dummy-password-for-timing")


@router.post(
    "/login",
    response_model=TokenResponse
)
def login(
    data: UserLogin,
    request: Request,
    db: Session = Depends(get_db)
):
    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(client_ip)

    user = db.scalar(
        select(User).where(
            User.email == str(data.email).lower()
        )
    )

    stored_hash = (
        user.password_hash
        if user
        else DUMMY_PASSWORD_HASH
    )

    valid_password = verify_password(
        data.password,
        stored_hash
    )

    if user is None or not valid_password:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    return TokenResponse(
        access_token=create_access_token(user.id)
    )


@router.get(
    "/me",
    response_model=UserResponse
)
def get_me(
    current_user: User = Depends(get_current_user)
):
    return current_user