import os
import hashlib
import secrets

from datetime import datetime, timedelta, timezone

from fastapi import Request, Response, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from models.refresh_session import RefreshSession


REFRESH_TOKEN_DAYS = 14
REFRESH_COOKIE_NAME = "fitness_refresh"
REFRESH_COOKIE_PATH = "/auth"

COOKIE_SECURE = (
    os.getenv("AUTH_COOKIE_SECURE", "true").lower() == "true"
)

AUTH_ALLOWED_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "AUTH_ALLOWED_ORIGINS",
        "http://localhost:5173,http://localhost:8000"
    ).split(",")
    if origin.strip()
]


def require_trusted_origin(request: Request):
    origin = request.headers.get("origin")

    if origin not in AUTH_ALLOWED_ORIGINS:
        raise HTTPException(
            status_code=403,
            detail="Untrusted request origin"
        )


def hash_refresh_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def find_refresh_session(db: Session, token: str | None):
    if not token or len(token) > 128:
        return None

    statement = (
        select(RefreshSession)
        .where(
            RefreshSession.token_hash == hash_refresh_token(token)
        )
        .with_for_update()
    )

    return db.scalar(statement)


def create_refresh_session(db: Session, user_id: int):
    token = secrets.token_urlsafe(48)

    session = RefreshSession(
        user_id=user_id,
        token_hash=hash_refresh_token(token),
        expires_at=datetime.now(timezone.utc)
        + timedelta(days=REFRESH_TOKEN_DAYS)
    )

    db.add(session)
    db.flush()

    return session, token


def rotate_refresh_token(session: RefreshSession) -> str:
    new_token = secrets.token_urlsafe(48)

    session.token_hash = hash_refresh_token(new_token)

    return new_token


def set_refresh_cookie(
    response: Response,
    token: str,
    expires_at: datetime
):
    max_age = max(
        0,
        int(
            (expires_at - datetime.now(timezone.utc)).total_seconds()
        )
    )

    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="strict",
        path=REFRESH_COOKIE_PATH,
        max_age=max_age
    )

    response.headers["Cache-Control"] = "no-store"


def clear_refresh_cookie(response: Response):
    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        path=REFRESH_COOKIE_PATH,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="strict"
    )

    response.headers["Cache-Control"] = "no-store"