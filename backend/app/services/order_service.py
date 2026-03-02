from sqlalchemy.orm import Session, joinedload
from sqlalchemy import update
from fastapi import HTTPException, BackgroundTasks
from datetime import datetime
from app.models.order import Order, OrderStatus, OrderItem
from app.models.user import User
from app.schemas.order import OrderUpdate
from app.utils.email import send_order_confirmation_email, send_payment_confirmation_email, send_order_shipped_email, send_order_delivered_email

class OrderService:
    def get_user_orders(self, db: Session, user_id: int):
        return db.query(Order).options(
            joinedload(Order.order_items).joinedload(OrderItem.product),
            joinedload(Order.order_items).joinedload(OrderItem.variant)
        ).filter(Order.user_id == user_id).order_by(Order.created_at.desc()).all()

    def get_order(self, db: Session, order_id: int, user_id: int):
        order = db.query(Order).options(
            joinedload(Order.order_items).joinedload(OrderItem.product),
            joinedload(Order.order_items).joinedload(OrderItem.variant)
        ).filter(
            Order.id == order_id,
            Order.user_id == user_id
        ).first()
        
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        return order

    def create_order(self, db: Session, user_id: int, order_data: dict, background_tasks: BackgroundTasks, manual_items: list = None):
        # Imports here to avoid circular dependencies if any, or just for cleanliness
        from app.models.cart import CartItem
        from app.models.product import Product
        from app.models.order import OrderItem
        from app.models.product_variant import ProductVariant
        
        # Get cart items if no manual items provided
        cart_items = []
        if not manual_items:
            cart_items = db.query(CartItem).filter(CartItem.user_id == user_id).all()
        
        if not cart_items and not manual_items:
            raise HTTPException(status_code=400, detail="No items to order")
        
        # Calculate totals
        subtotal = 0
        order_items_data = []
        email_items = []
        
        # Helper to process an item
        def process_item(product_id, variant_id, quantity):
            product = db.query(Product).filter(Product.id == product_id).with_for_update().first()
            if not product:
                raise HTTPException(status_code=404, detail=f"Product {product_id} not found")
            if product.stock_quantity < quantity and not variant_id:
                raise HTTPException(status_code=400, detail="Insufficient stock")
            
            variant = None
            price = product.price
            size = None
            
            if variant_id:
                variant = db.query(ProductVariant).filter(ProductVariant.id == variant_id).with_for_update().first()
                if not variant:
                    raise HTTPException(status_code=404, detail=f"Variant {variant_id} not found")
                if variant.stock_quantity < quantity:
                    raise HTTPException(status_code=400, detail="Insufficient stock for selected size")
                if variant.price is not None:
                    price = variant.price
                size = variant.size
            
            email_items.append({
                "product_name": product.name,
                "image_url": product.image_url,
                "size": size,
                "quantity": quantity,
                "price": price
            })
            
            return {
                "product_id": product_id,
                "variant_id": variant_id,
                "quantity": quantity,
                "price_at_time": price,
                "item_total": price * quantity
            }

        if manual_items:
            for item in manual_items:
                data = process_item(item.product_id, item.variant_id, item.quantity)
                subtotal += data["item_total"]
                del data["item_total"]
                order_items_data.append(data)
        else:
            for cart_item in cart_items:
                if cart_item.variant_id:
                    variant = db.query(ProductVariant).filter(
                        ProductVariant.id == cart_item.variant_id,
                        ProductVariant.product_id == cart_item.product_id
                    ).with_for_update().first()
                    if not variant:
                        raise HTTPException(status_code=404, detail="Product variant not found")
                    if variant.stock_quantity < cart_item.quantity:
                        raise HTTPException(status_code=400, detail="Insufficient stock for selected size")
                else:
                    product = db.query(Product).filter(
                        Product.id == cart_item.product_id
                    ).with_for_update().first()
                    if not product:
                        raise HTTPException(status_code=404, detail="Product not found")
                    if product.stock_quantity < cart_item.quantity:
                        raise HTTPException(status_code=400, detail="Insufficient stock")

                # Cart items logic similar but using CartItem objects
                price = cart_item.product.price
                size = None
                if cart_item.variant:
                    if cart_item.variant.price is not None:
                        price = cart_item.variant.price
                    size = cart_item.variant.size
                
                email_items.append({
                    "product_name": cart_item.product.name,
                    "image_url": cart_item.product.image_url,
                    "size": size,
                    "quantity": cart_item.quantity,
                    "price": price
                })
                    
                item_total = price * cart_item.quantity
                subtotal += item_total
                
                order_items_data.append({
                    "product_id": cart_item.product_id,
                    "variant_id": cart_item.variant_id,
                    "quantity": cart_item.quantity,
                    "price_at_time": price
                })

        # Calculate tax and shipping
        tax = 0.0
        shipping_cost = 0.0
        total = subtotal + tax + shipping_cost
        
        # Create order
        db_order = Order(
            user_id=user_id,
            status=OrderStatus.PENDING,
            shipping_first_name=order_data.get("shipping_first_name"),
            shipping_last_name=order_data.get("shipping_last_name"),
            shipping_phone=order_data.get("shipping_phone"),
            shipping_address=order_data.get("shipping_address") or "",
            shipping_city=order_data.get("shipping_city"),
            shipping_state=order_data.get("shipping_state"),
            shipping_country=order_data.get("shipping_country"),
            subtotal=subtotal,
            tax=tax,
            shipping_cost=shipping_cost,
            total=total,
            order_notes=order_data.get("order_notes")
        )
        
        db.add(db_order)
        
        # Save Order Items
        for item_data in order_items_data:
            db_item = OrderItem(
                order=db_order,
                product_id=item_data["product_id"],
                variant_id=item_data["variant_id"],
                quantity=item_data["quantity"],
                price_at_time=item_data["price_at_time"]
            )
            db.add(db_item)

        if not manual_items:
            db.query(CartItem).filter(CartItem.user_id == user_id).delete()
        
        db.commit()
        db.refresh(db_order)

        # Update order number now that we have the ID
        db_order.order_number = Order.generate_order_number(db_order.id)
        db.commit()
        db.refresh(db_order)
        
        return db_order





    def _process_successful_payment(self, db: Session, order: Order, reference: str, bank_name: str, background_tasks: BackgroundTasks):
        """Unified method to mark order as paid and decrement stock. Fully idempotent."""
        from app.models.product import Product
        from app.models.product_variant import ProductVariant
        from app.core.cache import CacheManager
        from sqlalchemy.orm import selectinload
        
        print(f"\n[PAYMENT] >>> Processing Order {order.id} (Ref: {reference})")

        # 1. Lock the order row and LOAD ITEMS for exclusive access
        # We use selectinload instead of joinedload because PostgreSQL doesn't allow FOR UPDATE with OUTER JOINs
        db_order = db.query(Order).options(selectinload(Order.order_items)).filter(Order.id == order.id).with_for_update().first()
        
        if not db_order:
            print(f"[PAYMENT] ERROR: Order {order.id} not found in DB!")
            return

        # Handle both Enum objects and raw strings for robustness
        current_status = db_order.status.value if hasattr(db_order.status, 'value') else db_order.status
        print(f"[PAYMENT] DEBUG: Order {db_order.id} current status is '{current_status}'")
        
        if current_status != "pending":
            print(f"[PAYMENT] SKIP: Order {db_order.id} is already in status '{current_status}'. Skipping stock reduction.")
            return

        print(f"[PAYMENT] START: Commencing status update and stock reduction for Order {db_order.id}...")

        # Update status
        db_order.status = OrderStatus.PAID
        db_order.paid_at = datetime.utcnow()
        db_order.transfer_reference = reference
        db_order.bank_name = bank_name
        db_order.admin_notes = f"Payment verified via {bank_name} on {datetime.utcnow()}. Ref: {reference}"

        # Decrement Stock Atomically with validation
        for item in db_order.order_items:
            if item.variant_id:
                print(f"[PAYMENT] DEBUG: Reducing stock for Variant {item.variant_id} by quantity {item.quantity}")
                result = db.execute(
                    update(ProductVariant)
                    .where(ProductVariant.id == item.variant_id)
                    .where(ProductVariant.stock_quantity >= item.quantity)
                    .values(stock_quantity=ProductVariant.stock_quantity - item.quantity)
                )
                if result.rowcount == 0:
                    print(f"[PAYMENT] ERROR: Insufficient stock for Variant {item.variant_id} (requested {item.quantity})!")
                    db.rollback()
                    raise HTTPException(status_code=400, detail=f"Insufficient stock for variant {item.variant_id}")
                print(f"[PAYMENT] DEBUG: Successfully reduced stock for Variant {item.variant_id}")
            else:
                print(f"[PAYMENT] DEBUG: Reducing stock for Product {item.product_id} by quantity {item.quantity}")
                result = db.execute(
                    update(Product)
                    .where(Product.id == item.product_id)
                    .where(Product.stock_quantity >= item.quantity)
                    .values(stock_quantity=Product.stock_quantity - item.quantity)
                )
                if result.rowcount == 0:
                    print(f"[PAYMENT] ERROR: Insufficient stock for Product {item.product_id} (requested {item.quantity})!")
                    db.rollback()
                    raise HTTPException(status_code=400, detail=f"Insufficient stock for product {item.product_id}")
                print(f"[PAYMENT] DEBUG: Successfully reduced stock for Product {item.product_id}")
        
        db.commit()
        db.refresh(db_order)
        print(f"[PAYMENT] SUCCESS: Order {db_order.id} is now PAID. Stock updated and transaction committed.")

        # Clear product cache so the shop shows updated stock levels immediately
        background_tasks.add_task(CacheManager.clear_product_cache)

        # Send confirmation email
        user = db.query(User).filter(User.id == order.user_id).first()
        if user and user.email:
            email_items = []
            for item in order.order_items:
                email_items.append({
                    "product_name": item.product.name,
                    "image_url": item.product.image_url,
                    "size": item.variant.size if item.variant else None,
                    "quantity": item.quantity,
                    "price": item.price_at_time
                })
                
            background_tasks.add_task(
                send_payment_confirmation_email,
                user.email,
                user.first_name or "Customer",
                order.order_number,
                order.total,
                email_items
            )

    def mark_shipped(self, db: Session, order_id: int, background_tasks: BackgroundTasks):
        order = db.query(Order).filter(Order.id == order_id).first()
        
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        if order.status != OrderStatus.PAID:
            raise HTTPException(status_code=400, detail="Order must be paid before marking as shipped")
        
        # Capture data before commit
        user = db.query(User).filter(User.id == order.user_id).first()
        user_email = user.email if user else None
        first_name = user.first_name if user else "Customer"
        order_ref = order.order_number
        order_total = order.total
        
        email_items = []
        for item in order.order_items:
            email_items.append({
                "product_name": item.product.name,
                "image_url": item.product.image_url,
                "size": item.variant.size if item.variant else None,
                "quantity": item.quantity,
                "price": item.price_at_time
            })

        order.status = OrderStatus.SHIPPED
        order.shipped_at = datetime.utcnow()
        
        if order.admin_notes:
            order.admin_notes += f" | Marked as shipped on {datetime.utcnow()}"
        else:
            order.admin_notes = f"Marked as shipped on {datetime.utcnow()}"
            
        db.commit()
        
        if user_email:
            background_tasks.add_task(
                send_order_shipped_email,
                user_email,
                first_name,
                order_ref,
                order_total,
                email_items
            )
        
        return {"message": f"Order {order_id} marked as shipped"}

    def mark_delivered(self, db: Session, order_id: int, background_tasks: BackgroundTasks):
        order = db.query(Order).filter(Order.id == order_id).first()
        
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        if order.status not in [OrderStatus.PAID, OrderStatus.SHIPPED]:
            raise HTTPException(status_code=400, detail="Order must be paid or shipped before marking as delivered")
        
        # Capture data before commit
        user = db.query(User).filter(User.id == order.user_id).first()
        user_email = user.email if user else None
        first_name = user.first_name if user else "Customer"
        order_ref = order.order_number

        # Gather items details for email
        email_items = []
        for item in order.order_items:
            email_items.append({
                "product_name": item.product.name,
                "image_url": item.product.image_url,
                "size": item.variant.size if item.variant else None,
                "quantity": item.quantity,
                "price": item.price_at_time
            })

        order.status = OrderStatus.DELIVERED
        order.delivered_at = datetime.utcnow()
        
        if order.admin_notes:
            order.admin_notes += f" | Marked as delivered on {datetime.utcnow()}"
        else:
            order.admin_notes = f"Marked as delivered on {datetime.utcnow()}"
        
        db.commit()
        
        if user_email:
            background_tasks.add_task(
                send_order_delivered_email,
                user_email,
                first_name,
                order_ref,
                order.total,
                email_items
            )
        
        return {"message": f"Order {order_id} marked as delivered"}

    def update_order(self, db: Session, order_id: int, order_update: OrderUpdate):
        order = db.query(Order).filter(Order.id == order_id).first()
        
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        update_data = order_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(order, field, value)
        
        db.commit()
        
        return {"message": f"Order {order_id} updated successfully"}

    def delete_order(self, db: Session, order_id: int):
        order = db.query(Order).filter(Order.id == order_id).first()
        
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        # Delete associated order items first
        from app.models.order import OrderItem
        db.query(OrderItem).filter(OrderItem.order_id == order_id).delete()
        
        # Delete the order
        db.delete(order)
        db.commit()
        
        return {"message": f"Order {order_id} deleted successfully"}

    async def verify_paystack_payment(self, db: Session, reference: str, background_tasks: BackgroundTasks, user_id: int):
        from app.services.paystack_service import paystack_service
        
        # Verify with Paystack
        result = await paystack_service.verify_transaction(reference)
        if not result["success"]:
            raise HTTPException(status_code=400, detail="Transaction verification failed at Paystack")
        
        # Paystack reference is usually the reference we sent or their internal one
        # In our case, we'll store the reference or use it to find the order
        # For security, we should check if the amount matches the order total
        
        # Assuming we use the reference in the metadata or just as the reference
        payment_data = result["data"]
        order_id = payment_data.get("metadata", {}).get("order_id")
        
        if not order_id:
            # Fallback: find order by reference if we stored it there
            # order = db.query(Order).filter(Order.transfer_reference == reference).first()
            raise HTTPException(status_code=400, detail="No order ID associated with this transaction")

        order = db.query(Order).filter(Order.id == order_id).first()
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")

        if order.user_id != user_id:
            raise HTTPException(status_code=403, detail="Not authorized to verify this order")
            
        if order.status == OrderStatus.PAID:
            return {"message": "Order already processed", "order_id": order_id}

        # Verify amount matches (Paystack amount is in Naira, order.total is in Naira)
        if abs(result["amount"] - order.total) > 0.01:
            print(f"[PAYMENT] ERROR: Amount discrepancy for Order {order_id}. Expected {order.total}, got {result['amount']}")
            raise HTTPException(status_code=400, detail="Payment amount discrepancy")

        # Confirm and Decrement Stock
        return self._process_successful_payment(db, order, reference, "Paystack", background_tasks)

order_service = OrderService()
