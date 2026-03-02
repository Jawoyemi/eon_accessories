from fastapi import APIRouter, Depends, Response, Form, File, UploadFile, BackgroundTasks, Request, status, Header, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models.user import User
from app.schemas.order import OrderCreate, OrderOut
from app.utils.auth import get_current_active_user
from app.utils.invoice import generate_invoice_pdf
from app.core.rate_limiter import RateLimiter
from app.services.order_service import order_service
from app.core.config import settings
from app.core.redis import redis_client
import os
import shutil
import uuid
import hmac
import hashlib
import json
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

router = APIRouter()

@router.get("/", response_model=List[OrderOut])
def get_user_orders(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return order_service.get_user_orders(db, current_user.id)

@router.get("/{order_id}", response_model=OrderOut)
def get_order(
    order_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return order_service.get_order(db, order_id, current_user.id)

@router.post("/", response_model=OrderOut, status_code=status.HTTP_201_CREATED, dependencies=[Depends(RateLimiter(times=5, seconds=60))])
async def create_order(
    order_data: OrderCreate,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
    x_idempotency_key: Optional[str] = Header(None)
):
    # Idempotency check - prevent duplicate orders from double-clicks
    if x_idempotency_key:
        idempotency_cache_key = f"order_idempotency:{current_user.id}:{x_idempotency_key}"
        try:
            claimed = await redis_client.set(idempotency_cache_key, "LOCK", nx=True, ex=300)
            if not claimed:
                existing_order_id = await redis_client.get(idempotency_cache_key)
                if existing_order_id and existing_order_id != "LOCK":
                    # Return existing order instead of creating duplicate
                    logger.info(f"Idempotency key hit: {x_idempotency_key}, returning order {existing_order_id}")
                    return order_service.get_order(db, int(existing_order_id), current_user.id)
                raise HTTPException(status_code=409, detail="Order creation in progress. Please retry.")
        except Exception as e:
            logger.warning(f"Redis idempotency check failed: {e}")
    
    # Convert Pydantic models to dicts/lists as needed by the service
    order_dict = order_data.dict()
    items = order_data.items # List of OrderItemCreate
    
    try:
        new_order = order_service.create_order(db, current_user.id, order_dict, background_tasks, items)
    except Exception:
        if x_idempotency_key:
            try:
                await redis_client.delete(idempotency_cache_key)
            except Exception as e:
                logger.warning(f"Failed to clear idempotency lock: {e}")
        raise
    
    # Store idempotency key -> order_id for 24 hours
    if x_idempotency_key:
        try:
            await redis_client.setex(idempotency_cache_key, 86400, str(new_order.id))
        except Exception as e:
            logger.warning(f"Failed to store idempotency key: {e}")
    
    return new_order



@router.get("/{order_id}/invoice")
def get_invoice(
    order_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    order = order_service.get_order(db, order_id, current_user.id)
    
    # Generate PDF
    pdf_bytes = generate_invoice_pdf(order)
    
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=invoice-{order.id}.pdf"}
    )

@router.post("/paystack/verify/{reference}")
async def verify_payment(
    reference: str,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Legacy endpoint for frontend backward compatibility after checkout redirect"""
    # The true verification happens in the background via Go service, 
    # but this bridge keeps the frontend workflow intact.
    # It attempts to verify directly with Paystack as a fallback.
    return await order_service.verify_paystack_payment(db, reference, background_tasks, current_user.id)


# Note: Paystack webhooks and verification are now primary handled by the Go Payment Service.