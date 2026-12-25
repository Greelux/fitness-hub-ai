from fastapi import APIRouter, HTTPException, Request, Depends
from fastapi.responses import StreamingResponse
from openai import AuthenticationError, RateLimitError, OpenAIError

from core.tokens import get_current_user
from core.rate_limit import check_rate_limit
from models.user import User
from schemas.chat import ChatRequest

from services.ai_service import (
    generate_response,
    create_stream,
    generate_sse,
    AIResponseError,
)

router = APIRouter(
    prefix="/chat",
    tags=["Chat"],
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


@router.post("")
def chat(
    req: ChatRequest,
    request: Request,
    user: User = Depends(get_current_user)
):
    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(client_ip)

    try:
        return {"text": generate_response(req, user.id)}

    except OpenAIError as error:
        raise handle_openai_error(error) from error

    except AIResponseError as error:
        raise HTTPException(
            status_code=502,
            detail=str(error)
        ) from error


@router.post("/stream")
def chat_stream(
    req: ChatRequest,
    request: Request,
    user: User = Depends(get_current_user)
):
    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(client_ip)

    try:
        stream = create_stream(req)

    except OpenAIError as error:
        raise handle_openai_error(error) from error

    return StreamingResponse(
        generate_sse(req, stream, user.id),
        media_type="text/event-stream"
    )