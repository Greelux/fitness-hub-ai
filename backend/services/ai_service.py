import json
import logging
from typing import List

from dotenv import load_dotenv
from openai import OpenAI

from schemas.chat import ChatMessage, ChatRequest
from services.prompts import FITNESS_COACH_PROMPT

load_dotenv()

client = OpenAI()
logger = logging.getLogger(__name__)


def trim_messages(
    messages: List[ChatMessage],
    max_chars: int = 8000
) -> List[dict]:
    total = 0
    kept = []

    for message in reversed(messages):
        total += len(message.content)

        if total > max_chars:
            break

        kept.append({
            "role": message.role,
            "content": message.content
        })

    return list(reversed(kept))


def generate_response(req: ChatRequest) -> str:
    response = client.responses.create(
        model=req.model,
        input=trim_messages(req.messages),
        temperature=req.temperature,
        max_output_tokens=req.max_output_tokens,
        instructions=FITNESS_COACH_PROMPT,
        store=False,
    )

    return response.output_text


def create_stream(req: ChatRequest):
    return client.responses.create(
        model=req.model,
        input=trim_messages(req.messages),
        temperature=req.temperature,
        max_output_tokens=req.max_output_tokens,
        instructions=FITNESS_COACH_PROMPT,
        stream=True,
        store=False,
    )


def generate_sse(stream):
    try:
        for event in stream:
            if event.type == "response.output_text.delta":
                data = {"delta": event.delta}

                yield f"data: {json.dumps(data, ensure_ascii=False)}\n\n"

            elif event.type in ("error", "response.failed"):
                yield 'data: {"error": true}\n\n'
                return

        yield 'data: {"done": true}\n\n'

    except Exception:
        logger.exception("AI streaming failed")
        yield 'data: {"error": true}\n\n'

    finally:
        stream.close()