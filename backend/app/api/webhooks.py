from fastapi import APIRouter, Depends, HTTPException, Request, BackgroundTasks
from sqlalchemy.orm import Session
import hmac
import hashlib
import json
import logging
import math
from app.database import get_db
from app.core.config import settings
from app.models.order import Order
from app.models.transaction import Transaction
from app.services.order_service import order_service

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/paystack")
async def paystack_webhook(
    request: Request,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    # Get the raw body for signature verification
    body = await request.body()
    
    # Verify Paystack signature
    payload_signature = request.headers.get("x-paystack-signature")
    if not payload_signature:
        logger.warning("Paystack webhook received without signature")
        raise HTTPException(status_code=401, detail="Missing signature")
        
    hash_object = hmac.new(
        settings.PAYSTACK_SECRET_KEY.encode('utf-8'),
        msg=body,
        digestmod=hashlib.sha512
    )
    expected_signature = hash_object.hexdigest()
    
    if not hmac.compare_digest(expected_signature, payload_signature):
        logger.warning(f"Paystack signature mismatch. Expected: {expected_signature}, Got: {payload_signature}")
        raise HTTPException(status_code=401, detail="Invalid signature")

    # Process the event
    data = json.loads(body)
    event = data.get("event")
    
    logger.info(f"Received Paystack webhook event: {event}")
    
    if event == "charge.success":
        # Extract metadata or reference
        order_data = data.get("data", {})
        reference = order_data.get("reference")
        metadata = order_data.get("metadata", {})
        order_id = metadata.get("order_id")
        amount_kobo = order_data.get("amount")
        
        # Paystack calls can sometimes lack metadata if not initialized with it,
        # but our initializations include it.
        if not order_id:
            logger.error(f"Paystack webhook: order_id missing in metadata for ref {reference}")
            return {"status": "error", "message": "order_id missing"}

        # Find the order
        order = db.query(Order).filter(Order.id == int(order_id)).first()
        if not order:
            logger.error(f"Paystack webhook: Order {order_id} not found")
            return {"status": "error", "message": "Order not found"}

        transaction = db.query(Transaction).filter(
            Transaction.reference == reference,
            Transaction.order_id == order.id,
        ).first()
        if not transaction:
            logger.error(f"Paystack webhook: Transaction {reference} not found for order {order_id}")
            raise HTTPException(status_code=404, detail="Transaction not found")

        if amount_kobo is None:
            logger.error(f"Paystack webhook: amount missing for ref {reference}")
            return {"status": "error", "message": "amount missing"}

        amount_paid = float(amount_kobo) / 100
        if math.fabs(amount_paid - order.total) > 0.01 or math.fabs(amount_paid - transaction.amount) > 0.01:
            logger.error(f"Paystack webhook: amount mismatch for order {order_id}. Expected {order.total}, got {amount_paid}")
            return {"status": "error", "message": "amount mismatch"}

        # Process successful payment
        # Note: _process_successful_payment is idempotent internally
        try:
            order_service._process_successful_payment(
                db=db,
                order=order,
                reference=reference,
                bank_name="Paystack Webhook",
                background_tasks=background_tasks
            )
            transaction.status = "SUCCESS"
            transaction.verified = True
            transaction.raw_gateway_response = body.decode("utf-8", errors="replace")
            db.commit()
            logger.info(f"Payment success processed for order {order_id} via webhook")
        except Exception as e:
            logger.error(f"Error processing payment for order {order_id}: {str(e)}")
            return {"status": "error", "message": str(e)}

    return {"status": "success"}
