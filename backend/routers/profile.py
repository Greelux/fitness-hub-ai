from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy.dialects.postgresql import insert

from core.database import get_db
from core.tokens import get_current_user
from models.user import User
from models.profile import UserProfile
from schemas.profile import ProfileData, ProfileResponse


router = APIRouter(prefix="/profile", tags=["Profile"])


@router.get("", response_model=ProfileResponse | None)
def get_profile(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.get(UserProfile, user.id)


@router.put("", response_model=ProfileResponse)
def save_profile(
    data: ProfileData,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    values = data.model_dump()

    statement = insert(UserProfile).values(
        user_id=user.id,
        **values
    )

    statement = statement.on_conflict_do_update(
        index_elements=[UserProfile.user_id],
        set_=values
    )

    db.execute(statement)
    db.commit()

    return db.get(UserProfile, user.id)