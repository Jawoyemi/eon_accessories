import logging
from urllib.parse import quote

import httpx
from fastapi import HTTPException, UploadFile, status

from app.core.config import settings
from app.utils.file_security import generate_unique_filename

logger = logging.getLogger(__name__)


async def upload_product_image(image: UploadFile) -> str:
    if not settings.SUPABASE_URL or not settings.SUPABASE_SERVICE_ROLE_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Product image storage is not configured.",
        )

    content = await image.read()
    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded image is empty.",
        )
    if len(content) > settings.PRODUCT_IMAGE_MAX_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image too large. Maximum size is 2MB.",
        )
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Please upload an image file.",
        )

    bucket = quote(settings.SUPABASE_STORAGE_BUCKET, safe="")
    object_path = quote(f"products/{generate_unique_filename(image.filename or 'product.jpg')}", safe="/")
    project_url = settings.SUPABASE_URL.rstrip("/")
    object_url = f"{project_url}/storage/v1/object/{bucket}/{object_path}"
    key = settings.SUPABASE_SERVICE_ROLE_KEY
    headers = {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Content-Type": image.content_type,
        "Cache-Control": "3600",
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(object_url, content=content, headers=headers)
            response.raise_for_status()
    except httpx.HTTPError as exc:
        logger.error("Supabase product image upload failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Could not store the product image. Please try again.",
        ) from exc

    return f"{project_url}/storage/v1/object/public/{bucket}/{object_path}"
