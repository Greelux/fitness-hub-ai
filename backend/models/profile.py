from sqlalchemy import ForeignKey, String, Float
from sqlalchemy.orm import Mapped, mapped_column

from core.database import Base


class UserProfile(Base):
    __tablename__ = "user_profiles"

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True
    )

    display_name: Mapped[str] = mapped_column(String(80))
    age: Mapped[int | None]
    height_cm: Mapped[int | None]
    weight_kg: Mapped[float | None] = mapped_column(Float)
    goal: Mapped[str] = mapped_column(String(50))
    activity_level: Mapped[str] = mapped_column(String(30))