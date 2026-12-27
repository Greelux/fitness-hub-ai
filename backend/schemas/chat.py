from typing import List
from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    role: str = Field(
        ..., examples=["user", "assistant", "system"]
    )
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    model: str = "gpt-4o-mini"
    temperature: float = 0.4
    max_output_tokens: int = Field(default=1500, ge=100, le=1500)