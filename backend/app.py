from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from openai import AuthenticationError, RateLimitError, OpenAIError

from schemas.chat import ChatRequest
from core.rate_limit import check_rate_limit
from services.ai_service import (
    generate_response,
    create_stream,
    generate_sse,
)

app = FastAPI(
    title="Fitness Hub AI",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


def handle_openai_error(error: OpenAIError) -> HTTPException:
    if isinstance(error, AuthenticationError):
        return HTTPException(
            status_code=401,
            detail="Invalid OPENAI_API_KEY"
        )

    if isinstance(error, RateLimitError):
        return HTTPException(
            status_code=429,
            detail="OpenAI rate limit exceeded"
        )

    return HTTPException(
        status_code=502,
        detail="OpenAI service error"
    )


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/chat")
def chat(req: ChatRequest, request: Request):
    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(client_ip)

    try:
        return {"text": generate_response(req)}

    except OpenAIError as error:
        raise handle_openai_error(error) from error


@app.post("/chat/stream")
def chat_stream(req: ChatRequest, request: Request):
    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(client_ip)

    try:
        stream = create_stream(req)

    except OpenAIError as error:
        raise handle_openai_error(error) from error

    return StreamingResponse(
        generate_sse(stream),
        media_type="text/event-stream"
    )