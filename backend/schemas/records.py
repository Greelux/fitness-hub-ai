from datetime import datetime, date as DateValue
from typing import Literal

from pydantic import BaseModel, Field, ConfigDict


class RecordBase(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
        allow_inf_nan=False,
        from_attributes=True
    )


class WorkoutCreate(RecordBase):
    name: str = Field(min_length=1, max_length=150)
    type: Literal["strength", "cardio", "mobility"]
    minutes: int = Field(ge=0, le=1440)


class WorkoutResponse(WorkoutCreate):
    id: int
    created_at: datetime = Field(serialization_alias="createdAt")


class MealCreate(RecordBase):
    name: str = Field(min_length=1, max_length=150)
    type: Literal["breakfast", "lunch", "dinner", "snack"]

    kcal: float = Field(ge=0)
    p: float = Field(ge=0)
    f: float = Field(ge=0)
    c: float = Field(ge=0)


class MealResponse(MealCreate):
    id: int
    created_at: datetime = Field(serialization_alias="createdAt")


class ProgressCreate(RecordBase):
    date: DateValue
    weight: float = Field(gt=0, le=500)
    note: str = Field(default="", max_length=500)


class ProgressResponse(ProgressCreate):
    id: int