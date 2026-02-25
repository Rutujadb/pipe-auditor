import time
from typing import Dict, List

from fastapi import HTTPException, status


WINDOW_SECONDS = 60 * 60  # 1 hour
MAX_REQUESTS = 10

_requests: Dict[str, List[float]] = {}


def check_rate_limit(key: str) -> None:
  now = time.time()
  window_start = now - WINDOW_SECONDS

  timestamps = [t for t in _requests.get(key, []) if t >= window_start]

  if len(timestamps) >= MAX_REQUESTS:
    raise HTTPException(
      status_code=status.HTTP_429_TOO_MANY_REQUESTS,
      detail='Rate limit exceeded: 10 scans per hour',
    )

  timestamps.append(now)
  _requests[key] = timestamps

