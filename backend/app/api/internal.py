from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, Header
from typing import Optional
import math
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.order import Order
from app.models.user import User
from app.services.order_service import order_service
from app.core.config import settings
from app.utils.email import send_payment_confirmation_email
from pydantic import BaseModel

router = APIRouter()

def verify_internal_key(x_internal_key: str = Header(...)):
    if x_internal_key != settings.INTERNAL_API_KEY:
        raise HTTPException(status_code=403, detail="Invalid internal API key")
    return x_internal_key

class InternalPaymentSuccess(BaseModel):
    order_id: int
    reference: Optional[str] = None
    amount: float

@router.post("/payment-success-notification", dependencies=[Depends(verify_internal_key)])
async def notify_payment_success(
    payload: InternalPaymentSuccess,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    print(f"DEBUG: Internal notification received for Order {payload.order_id}")
    order = db.query(Order).filter(Order.id == payload.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if math.fabs(payload.amount - order.total) > 0.01:
        raise HTTPException(status_code=400, detail="Payment amount mismatch")
    
    # Mark as paid and decrement stock
    try:
        order_service._process_successful_payment(
            db, 
            order, 
            reference=payload.reference or f"internal_{payload.order_id}", 
            bank_name="Paystack (Internal)",
            background_tasks=background_tasks
        )
    except Exception as e:
        print(f"ERROR: Failed to process successful payment internally: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    
    return {"message": "Payment processed and notification queued"}
