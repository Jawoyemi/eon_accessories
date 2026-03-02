from fastapi import APIRouter, Depends, HTTPException, status
from app.core.config import settings
from app.utils.auth import get_current_active_user
import httpx

router = APIRouter()


def _payment_headers() -> dict:
    headers = {"Content-Type": "application/json"}
    if settings.PAYMENT_API_KEY:
        headers["x-payment-key"] = settings.PAYMENT_API_KEY
    return headers


@router.post("/initialize")
async def initialize_payment(
    payload: dict,
    current_user=Depends(get_current_active_user)
):
    if not settings.PAYMENT_SERVICE_URL:
        raise HTTPException(status_code=500, detail="Payment service URL not configured")

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                f"{settings.PAYMENT_SERVICE_URL}/api/payments/initialize",
                json=payload,
                headers=_payment_headers()
            )
    except httpx.RequestError as exc:
        raise HTTPException(status_code=503, detail=f"Payment service unavailable: {exc}")

    if resp.status_code >= 400:
        raise HTTPException(status_code=resp.status_code, detail=resp.text)

    return resp.json()


@router.get("/verify/{reference}")
async def verify_payment(
    reference: str,
    current_user=Depends(get_current_active_user)
):
    if not settings.PAYMENT_SERVICE_URL:
        raise HTTPException(status_code=500, detail="Payment service URL not configured")

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.get(
                f"{settings.PAYMENT_SERVICE_URL}/api/payments/verify/{reference}",
                headers=_payment_headers()
            )
    except httpx.RequestError as exc:
        raise HTTPException(status_code=503, detail=f"Payment service unavailable: {exc}")

    if resp.status_code >= 400:
        raise HTTPException(status_code=resp.status_code, detail=resp.text)

    return resp.json()
