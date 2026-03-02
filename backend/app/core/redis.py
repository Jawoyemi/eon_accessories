import redis.asyncio as redis
from app.core.config import settings

# Initialize Redis client
# We use from_url to create the client. 
# decode_responses=True ensures we get Python strings instead of bytes.
redis_client = redis.from_url(
    settings.REDIS_URL, 
    encoding="utf-8", 
    decode_responses=True
)

async def close_redis():
    await redis_client.close()
