import json
import functools
import hashlib
import logging
import inspect
from typing import Optional, Any
from fastapi.encoders import jsonable_encoder
from app.core.redis import redis_client
from app.core.config import settings

logger = logging.getLogger(__name__)

def cache_response(expire: int = 3600, key_prefix: str = "cache"):
    """
    Decorator to cache FastAPI route responses in Redis.
    Works for async route handlers.
    """
    def decorator(func):
        @functools.wraps(func)
        async def wrapper(*args, **kwargs):
            # Create a unique cache key based on function arguments (positional + keyword)
            bound_values = inspect.signature(func).bind_partial(*args, **kwargs).arguments
            cache_args = {
                k: str(v)
                for k, v in bound_values.items()
                if k not in ['db', 'current_user', 'background_tasks', 'request']
            }
            args_str = json.dumps(cache_args, sort_keys=True)
            args_hash = hashlib.md5(args_str.encode()).hexdigest()
            key = f"{key_prefix}:{func.__name__}:{args_hash}"
            
            # Try to get data from cache
            try:
                cached_data = await redis_client.get(key)
                if cached_data:
                    return json.loads(cached_data)
            except Exception:
                # If Redis fails, just proceed to call the function (fail-safe)
                pass

            # Call the actual function
            from fastapi.concurrency import run_in_threadpool
            
            if inspect.iscoroutinefunction(func):
                result = await func(*args, **kwargs)
            else:
                result = await run_in_threadpool(func, *args, **kwargs)

            # Store result in cache (Fail-Safe)
            try:
                # jsonable_encoder handles SQLAlchemy models and Pydantic models automatically
                serializable_result = jsonable_encoder(result)
                await redis_client.setex(key, expire, json.dumps(serializable_result))
            except Exception as e:
                logger.warning(f"Cache storage failed: {e}")
                pass

            return result
        return wrapper
    return decorator

class CacheManager:
    @staticmethod
    async def clear_prefix(prefix: str):
        """Clear all keys starting with a specific prefix."""
        try:
            pattern = f"{prefix}:*"
            deleted = 0
            batch = []
            async for key in redis_client.scan_iter(match=pattern, count=500):
                batch.append(key)
                if len(batch) >= 500:
                    await redis_client.delete(*batch)
                    deleted += len(batch)
                    batch = []
            if batch:
                await redis_client.delete(*batch)
                deleted += len(batch)

            if deleted > 0:
                logger.info(f"CACHE: Cleared {deleted} keys with pattern '{pattern}'")
                print(f"INFO: CACHE: Cleared {deleted} keys with pattern '{pattern}'")
            else:
                logger.info(f"CACHE: No keys found with pattern '{pattern}'")
                print(f"INFO: CACHE: No keys found with pattern '{pattern}'")
        except Exception as e:
            logger.warning(f"CACHE: Clearing failed for prefix {prefix}: {e}")
            print(f"WARNING: CACHE: Clearing failed for prefix {prefix}: {e}")

    @staticmethod
    async def clear_product_cache(product_id: Optional[int] = None):
        """Clears relevant product cache keys."""
        # Clear general product lists (shop page)
        await CacheManager.clear_prefix("products")
        # Clear individual product detail pages
        await CacheManager.clear_prefix("product")
        
        if product_id:
            print(f"INFO: Cache cleared for all products, specifically triggered by ID {product_id}")
        else:
            print("INFO: All product caches cleared (lists and details)")
