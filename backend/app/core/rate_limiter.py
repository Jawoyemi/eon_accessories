from fastapi import HTTPException, Request, status
from app.core.redis import redis_client
import time
import math
from jose import jwt, JWTError
from app.core.config import settings
import logging
from collections import defaultdict
import asyncio

logger = logging.getLogger(__name__)

# Fallback in-memory storage for when Redis is down
# Format: { "ip:path": {"tokens": 10.0, "last_updated": 1625000000.0} }
_local_storage = defaultdict(lambda: {"tokens": 0.0, "last_updated": 0.0})
_storage_lock = asyncio.Lock()

class RateLimiter:
    def __init__(self, times: int = 10, seconds: int = 60):
        self.times = times
        self.seconds = seconds
        self.capacity = float(times)
        self.rate = float(times) / float(seconds)

    async def __call__(self, request: Request):
        # 1. Bypass check for Admins (based on JWT)
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            try:
                payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
                if payload.get("is_admin", False):
                    return
            except JWTError:
                pass
        
        client_ip = request.client.host
        key = f"rate_limit:{client_ip}:{request.url.path}"
        current_time = time.time()

        try:
            # --- TRY REDIS FIRST (Primary Method) ---
            lua_script = """
            local key = KEYS[1]
            local capacity = tonumber(ARGV[1])
            local rate = tonumber(ARGV[2])
            local now = tonumber(ARGV[3])
            local requested = tonumber(ARGV[4])
            
            local tokens = tonumber(redis.call("HGET", key, "tokens"))
            local last_updated = tonumber(redis.call("HGET", key, "last_updated"))
            
            if tokens == nil then
                tokens = capacity
                last_updated = now
            end
            
            local elapsed = math.max(0, now - last_updated)
            local added = elapsed * rate
            local new_tokens = math.min(capacity, tokens + added)
            
            if new_tokens >= requested then
                new_tokens = new_tokens - requested
                redis.call("HSET", key, "tokens", new_tokens)
                redis.call("HSET", key, "last_updated", now)
                local ttl = math.ceil(capacity / rate) + 60
                redis.call("EXPIRE", key, ttl)
                return {1, new_tokens}
            else
                local needed = requested - new_tokens
                local wait_time = needed / rate
                return {0, wait_time}
            end
            """
            
            result = await redis_client.eval(lua_script, 1, key, self.capacity, self.rate, current_time, 1)
            allowed = result[0]
            
            if not allowed:
                wait_time = result[1]
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=f"Too many attempts. Please try again in {math.ceil(wait_time)} seconds."
                )

        except HTTPException:
            raise
        except Exception as e:
            # --- FALLBACK: IN-MEMORY TRACKING (Redis is down) ---
            logger.warning(f"Redis unavailable, falling back to in-memory rate limiting: {e}")
            
            async with _storage_lock:
                # Basic cleanup to prevent unbounded growth
                if len(_local_storage) > 10000:
                    cutoff = current_time - (self.seconds * 10)
                    stale_keys = [k for k, v in _local_storage.items() if v["last_updated"] and v["last_updated"] < cutoff]
                    for k in stale_keys:
                        _local_storage.pop(k, None)

                state = _local_storage[key]

                # Initial state
                if state["last_updated"] == 0:
                    state["tokens"] = self.capacity
                    state["last_updated"] = current_time

                # Refill tokens
                elapsed = max(0, current_time - state["last_updated"])
                added = elapsed * self.rate
                new_tokens = min(self.capacity, state["tokens"] + added)

                if new_tokens >= 1:
                    # Allow
                    state["tokens"] = new_tokens - 1
                    state["last_updated"] = current_time
                    return
                else:
                    # Deny
                    needed = 1 - new_tokens
                    wait_time = needed / self.rate
                    raise HTTPException(
                        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                        detail=f"Too many attempts (fallback). Please try again in {math.ceil(wait_time)} seconds."
                    )
