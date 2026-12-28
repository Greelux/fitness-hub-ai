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

from datetime import datetime, timezone
from fastapi import Response

from core.tokens import ACCESS_TOKEN_MINUTES

from core.refresh_tokens import (
    REFRESH_COOKIE_NAME,
    require_trusted_origin,
    find_refresh_session,
    create_refresh_session,
    rotate_refresh_token,
    set_refresh_cookie,
    clear_refresh_cookie,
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
    response: Response,
    db: Session = Depends(get_db)
):
    require_trusted_origin(request)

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

    old_session = find_refresh_session(
        db,
        request.cookies.get(REFRESH_COOKIE_NAME)
    )

    if old_session:
        db.delete(old_session)

    session, refresh_token = create_refresh_session(db, user.id)

    session_id = session.id
    user_id = user.id
    expires_at = session.expires_at

    db.commit()

    set_refresh_cookie(response, refresh_token, expires_at)

    return TokenResponse(
        access_token=create_access_token(user_id, session_id),
        expires_in=ACCESS_TOKEN_MINUTES * 60
    )


@router.get(
    "/me",
    response_model=UserResponse
)
def get_me(
    current_user: User = Depends(get_current_user)
):
    return current_user

@router.post(
    "/refresh",
    response_model=TokenResponse
)
def refresh(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    require_trusted_origin(request)

    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(client_ip)

    token = request.cookies.get(REFRESH_COOKIE_NAME)
    session = find_refresh_session(db, token)

    if (
        session is None
        or session.expires_at <= datetime.now(timezone.utc)
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired session"
        )

    new_refresh_token = rotate_refresh_token(session)

    session_id = session.id
    user_id = session.user_id
    expires_at = session.expires_at

    db.commit()

    set_refresh_cookie(
        response,
        new_refresh_token,
        expires_at
    )

    return TokenResponse(
        access_token=create_access_token(user_id, session_id),
        expires_in=ACCESS_TOKEN_MINUTES * 60
    )

@router.post("/logout", status_code=204)
def logout(
    request: Request,
    db: Session = Depends(get_db)
):
    require_trusted_origin(request)

    token = request.cookies.get(REFRESH_COOKIE_NAME)
    session = find_refresh_session(db, token)

    if session:
        db.delete(session)
        db.commit()

    response = Response(status_code=204)

    clear_refresh_cookie(response)

    return response