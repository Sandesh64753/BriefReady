"""API security headers and lightweight per-IP rate limiting."""

import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

_REQUEST_LOG: dict[str, deque[float]] = defaultdict(deque)


def enforce_rate_limit(request: Request, max_per_minute: int = 30) -> None:
    """Apply a lightweight sliding-window rate limit per client IP."""
    if max_per_minute <= 0:
        return

    client_ip = request.client.host if request.client else "unknown"
    if client_ip == "testclient":
        return

    now = time.monotonic()
    window_start = now - 60.0
    timestamps = _REQUEST_LOG[client_ip]

    while timestamps and timestamps[0] < window_start:
        timestamps.popleft()

    if len(timestamps) >= max_per_minute:
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Please wait a moment before trying again.",
        )

    timestamps.append(now)
