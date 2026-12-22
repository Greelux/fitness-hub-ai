from typing import Literal
from pydantic import BaseModel, Field, ConfigDict


class ProfileData(BaseModel):
    display_name: str = Field(min_length=1, max_length=80)

    age: int | None = Field(default=None, ge=18, le=120)
    height_cm: int | None = Field(default=None, gt=0, le=300)
    weight_kg: float | None = Field(default=None, gt=0, le=500)

    goal: Literal[
        "general_fitness",
        "muscle_gain",
        "strength",
        "endurance"
    ]

    activity_level: Literal["low", "moderate", "high"]


class ProfileResponse(ProfileData):
    user_id: int

    model_config = ConfigDict(from_attributes=True)