import time
from threading import Lock

from fastapi import HTTPException


RATE_WINDOW_SEC = 60
RATE_MAX_REQ = 30

_hits: dict[str, list[float]] = {}
_lock = Lock()


def check_rate_limit(client_id: str) -> None:
    now = time.monotonic()

    with _lock:
        times = [
            t for t in _hits.get(client_id, [])
            if now - t < RATE_WINDOW_SEC
        ]

        if len(times) >= RATE_MAX_REQ:
            raise HTTPException(
                status_code=429,
                detail="Rate limit exceeded"
            )

        times.append(now)
        _hits[client_id] = times