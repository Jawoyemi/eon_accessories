from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, PositiveInt
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.order import Order
from app.models.transaction import Transaction
from app.core.config import settings
from app.utils.auth import get_current_active_user
import httpx

router = APIRouter()


class InitializePaymentRequest(BaseModel):
    order_id: PositiveInt
    amount: float


def _payment_headers() -> dict:
    return {
        "Content-Type": "application/json",
        "x-payment-key": settings.PAYMENT_API_KEY,
    }


def _payment_service_url() -> str:
    base_url = settings.PAYMENT_SERVICE_URL
    if "://" not in base_url:
        base_url = f"http://{base_url}"
    return base_url.rstrip("/")


@router.post("/initialize")
async def initialize_payment(
    payload: InitializePaymentRequest,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(
        Order.id == payload.order_id,
        Order.user_id == current_user.id,
    ).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if not settings.PAYMENT_SERVICE_URL:
        raise HTTPException(status_code=500, detail="Payment service URL not configured")

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                f"{_payment_service_url()}/api/payments/initialize",
                json=payload.model_dump(),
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
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    transaction = db.query(Transaction).join(
        Order, Transaction.order_id == Order.id
    ).filter(
        Transaction.reference == reference,
        Order.user_id == current_user.id,
    ).first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Payment reference not found")

    if not settings.PAYMENT_SERVICE_URL:
        raise HTTPException(status_code=500, detail="Payment service URL not configured")

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.get(
                f"{_payment_service_url()}/api/payments/verify/{reference}",
                headers=_payment_headers()
            )
    except httpx.RequestError as exc:
        raise HTTPException(status_code=503, detail=f"Payment service unavailable: {exc}")

    if resp.status_code >= 400:
        raise HTTPException(status_code=resp.status_code, detail=resp.text)

    return resp.json()
