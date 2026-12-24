from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from core.database import get_db
from core.tokens import get_current_user

from models.user import User
from models.records import Workout, Meal, ProgressEntry

from schemas.records import (
    WorkoutCreate,
    WorkoutResponse,
    MealCreate,
    MealResponse,
    ProgressCreate,
    ProgressResponse,
)


router = APIRouter(tags=["Fitness Records"])

DB = Annotated[Session, Depends(get_db)]
CurrentUser = Annotated[User, Depends(get_current_user)]


def list_records(model, db, user_id):
    statement = (
        select(model)
        .where(model.user_id == user_id)
        .order_by(model.id.desc())
    )

    return db.scalars(statement).all()


def create_record(model, data, db, user_id):
    record = model(
        user_id=user_id,
        **data.model_dump()
    )

    db.add(record)
    db.commit()
    db.refresh(record)

    return record


def delete_record(model, record_id, db, user_id):
    record = db.scalar(
        select(model).where(
            model.id == record_id,
            model.user_id == user_id
        )
    )

    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Record not found"
        )

    db.delete(record)
    db.commit()

    return Response(status_code=204)

@router.get("/workouts", response_model=list[WorkoutResponse])
def get_workouts(db: DB, user: CurrentUser):
    return list_records(Workout, db, user.id)

@router.post("/workouts", response_model=WorkoutResponse, status_code=201)
def add_workout(data: WorkoutCreate, db: DB, user: CurrentUser):
    return create_record(Workout, data, db, user.id)

@router.delete("/workouts/{record_id}", status_code=204)
def remove_workout(record_id: int, db: DB, user: CurrentUser):
    return delete_record(Workout, record_id, db, user.id)


@router.get("/meals", response_model=list[MealResponse])
def get_meals(db: DB, user: CurrentUser):
    return list_records(Meal, db, user.id)

@router.post("/meals", response_model=MealResponse, status_code=201)
def add_meal(data: MealCreate, db: DB, user: CurrentUser):
    return create_record(Meal, data, db, user.id)

@router.delete("/meals/{record_id}", status_code=204)
def remove_meal(record_id: int, db: DB, user: CurrentUser):
    return delete_record(Meal, record_id, db, user.id)


@router.get("/progress", response_model=list[ProgressResponse])
def get_progress(db: DB, user: CurrentUser):
    return list_records(ProgressEntry, db, user.id)

@router.post("/progress", response_model=ProgressResponse, status_code=201)
def add_progress(data: ProgressCreate, db: DB, user: CurrentUser):
    return create_record(ProgressEntry, data, db, user.id)

@router.delete("/progress/{record_id}", status_code=204)
def remove_progress(record_id: int, db: DB, user: CurrentUser):
    return delete_record(ProgressEntry, record_id, db, user.id)