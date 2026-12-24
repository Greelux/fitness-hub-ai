from datetime import datetime, date as DateValue

from sqlalchemy import (
    ForeignKey, String, Float, Date,
    DateTime, func
)
from sqlalchemy.orm import Mapped, mapped_column

from core.database import Base


class Workout(Base):
    __tablename__ = "workouts"

    id: Mapped[int] = mapped_column(primary_key=True)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True
    )

    name: Mapped[str] = mapped_column(String(150))
    type: Mapped[str] = mapped_column(String(30))
    minutes: Mapped[int]

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class Meal(Base):
    __tablename__ = "meals"

    id: Mapped[int] = mapped_column(primary_key=True)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True
    )

    name: Mapped[str] = mapped_column(String(150))
    type: Mapped[str] = mapped_column(String(30))

    kcal: Mapped[float]
    p: Mapped[float]
    f: Mapped[float]
    c: Mapped[float]

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class ProgressEntry(Base):
    __tablename__ = "progress_entries"

    id: Mapped[int] = mapped_column(primary_key=True)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True
    )

    date: Mapped[DateValue] = mapped_column(Date)
    weight: Mapped[float] = mapped_column(Float)
    note: Mapped[str] = mapped_column(String(500), default="")