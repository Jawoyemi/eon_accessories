from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.cart import CartItem
from app.models.product import Product
from app.models.product_variant import ProductVariant
from app.schemas.cart import CartItemCreate, CartItemUpdate

class CartService:
    def get_cart(self, db: Session, user_id: int):
        cart_items = db.query(CartItem).filter(CartItem.user_id == user_id).all()
        
        total_items = sum(item.quantity for item in cart_items)
        subtotal = sum(
            item.quantity * (item.variant.price if item.variant and item.variant.price is not None else item.product.price) 
            for item in cart_items
        )
        
        return {
            "items": cart_items,
            "total_items": total_items,
            "subtotal": subtotal
        }

    def add_to_cart(self, db: Session, user_id: int, item: CartItemCreate):
        # Check if product exists
        product = db.query(Product).filter(
            Product.id == item.product_id,
            Product.is_active == True
        ).first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        # If variant_id is provided, validate it with row lock to prevent race conditions
        if item.variant_id:
            # Use FOR UPDATE lock to prevent concurrent overselling
            variant = db.query(ProductVariant).filter(
                ProductVariant.id == item.variant_id,
                ProductVariant.product_id == item.product_id
            ).with_for_update().first()
            if not variant:
                raise HTTPException(status_code=404, detail="Product variant not found")
            if variant.stock_quantity < item.quantity:
                raise HTTPException(status_code=400, detail="Insufficient stock for selected size")
        else:
            # Also lock the product if no variant
            product = db.query(Product).filter(
                Product.id == item.product_id
            ).with_for_update().first()
            if product.stock_quantity < item.quantity:
                raise HTTPException(status_code=400, detail="Insufficient stock")
        
        # Check if item already in cart (same product AND same variant)
        existing_item = db.query(CartItem).filter(
            CartItem.user_id == user_id,
            CartItem.product_id == item.product_id,
            CartItem.variant_id == item.variant_id
        ).first()
        
        if existing_item:
            existing_item.quantity += item.quantity
            db.commit()
            db.refresh(existing_item)
            return existing_item
        else:
            cart_item = CartItem(
                user_id=user_id,
                product_id=item.product_id,
                variant_id=item.variant_id,
                quantity=item.quantity
            )
            db.add(cart_item)
            db.commit()
            db.refresh(cart_item)
            return cart_item

    def update_cart_item(self, db: Session, user_id: int, item_id: int, item_update: CartItemUpdate):
        cart_item = db.query(CartItem).filter(
            CartItem.id == item_id,
            CartItem.user_id == user_id
        ).first()
        
        if not cart_item:
            raise HTTPException(status_code=404, detail="Cart item not found")
        
        if cart_item.variant_id:
            variant = db.query(ProductVariant).filter(
                ProductVariant.id == cart_item.variant_id,
                ProductVariant.product_id == cart_item.product_id
            ).with_for_update().first()
            if not variant:
                raise HTTPException(status_code=404, detail="Product variant not found")
            if variant.stock_quantity < item_update.quantity:
                raise HTTPException(status_code=400, detail="Insufficient stock for selected size")
        else:
            product = db.query(Product).filter(
                Product.id == cart_item.product_id
            ).with_for_update().first()
            if not product:
                raise HTTPException(status_code=404, detail="Product not found")
            if product.stock_quantity < item_update.quantity:
                raise HTTPException(status_code=400, detail="Insufficient stock")

        cart_item.quantity = item_update.quantity
        db.commit()
        db.refresh(cart_item)
        
        return cart_item

    def remove_from_cart(self, db: Session, user_id: int, item_id: int):
        cart_item = db.query(CartItem).filter(
            CartItem.id == item_id,
            CartItem.user_id == user_id
        ).first()
        
        if not cart_item:
            raise HTTPException(status_code=404, detail="Cart item not found")
        
        db.delete(cart_item)
        db.commit()
        
        return {"message": "Item removed from cart"}

    def clear_cart(self, db: Session, user_id: int):
        db.query(CartItem).filter(CartItem.user_id == user_id).delete()
        db.commit()
        
        return {"message": "Cart cleared"}

cart_service = CartService()
