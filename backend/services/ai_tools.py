import json

from sqlalchemy import select

from core.database import SessionLocal
from models.profile import UserProfile
from models.records import Workout, Meal, ProgressEntry


TOOL_DESCRIPTIONS = {
    "get_profile": "Get the user's fitness profile and goals.",
    "get_recent_workouts": "Get up to 20 recent workout records.",
    "get_recent_meals": "Get up to 20 recent meal records and macros.",
    "get_weight_progress": "Get up to 20 recent weight measurements."
}


FITNESS_TOOLS = [
    {
        "type": "function",
        "name": name,
        "description": description,
        "parameters": {
            "type": "object",
            "properties": {},
            "required": [],
            "additionalProperties": False
        },
        "strict": True
    }
    for name, description in TOOL_DESCRIPTIONS.items()
]


def recent_records(db, model, user_id):
    statement = (
        select(model)
        .where(model.user_id == user_id)
        .order_by(model.id.desc())
        .limit(20)
    )

    return db.scalars(statement).all()


def execute_tool(name: str, arguments: str, user_id: int):
    try:
        args = json.loads(arguments)
    except (ValueError, TypeError):
        return {"error": "Invalid arguments"}

    if args != {}:
        return {"error": "Unexpected arguments"}

    with SessionLocal() as db:

        if name == "get_profile":
            profile = db.get(UserProfile, user_id)

            if profile is None:
                return {"profile": None}

            return {
                "age": profile.age,
                "height_cm": profile.height_cm,
                "weight_kg": profile.weight_kg,
                "goal": profile.goal,
                "activity_level": profile.activity_level
            }

        if name == "get_recent_workouts":
            records = recent_records(db, Workout, user_id)

            return {
                "workouts": [
                    {
                        "name": w.name,
                        "type": w.type,
                        "minutes": w.minutes,
                        "date": w.created_at.isoformat()
                    }
                    for w in records
                ]
            }

        if name == "get_recent_meals":
            records = recent_records(db, Meal, user_id)

            return {
                "meals": [
                    {
                        "name": m.name,
                        "type": m.type,
                        "kcal": m.kcal,
                        "protein": m.p,
                        "fat": m.f,
                        "carbs": m.c,
                        "date": m.created_at.isoformat()
                    }
                    for m in records
                ]
            }

        if name == "get_weight_progress":
            statement = (
                select(ProgressEntry)
                .where(ProgressEntry.user_id == user_id)
                .order_by(
                    ProgressEntry.date.desc(),
                    ProgressEntry.id.desc()
                )
                .limit(20)
            )

            records = db.scalars(statement).all()

            return {
                "progress": [
                    {
                        "date": record.date.isoformat(),
                        "weight": record.weight
                    }
                    for record in records
                ]
            }

        return {"error": "Unknown tool"}