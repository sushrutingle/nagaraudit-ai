import hashlib
import time
from collections import defaultdict, deque
from fastapi import Request, HTTPException, status
from app.core.config import settings
from app.core.logging import logger


class RateLimiter:
    def __init__(self, requests_per_minute: int = None):
        self.requests_per_minute = requests_per_minute or settings.RATE_LIMIT_REQUESTS_PER_MINUTE
        self.clients: dict[str, deque] = defaultdict(deque)

    def is_allowed(self, client_id: str) -> bool:
        now = time.time()
        window = 60.0
        client_requests = self.clients[client_id]

        while client_requests and client_requests[0] < now - window:
            client_requests.popleft()

        if len(client_requests) >= self.requests_per_minute:
            logger.warning(f"Rate limit exceeded for client: {client_id}")
            return False

        client_requests.append(now)
        return True


rate_limiter = RateLimiter()


async def rate_limit_middleware(request: Request, call_next):
    client_id = request.client.host if request.client else "unknown"
    if not rate_limiter.is_allowed(client_id):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded. Please try again later.",
        )
    response = await call_next(request)
    return response