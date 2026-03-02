from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.wishlist import WishlistItem
from app.models.product import Product
from app.schemas.wishlist import WishlistItemCreate

class WishlistService:
    def get_wishlist(self, db: Session, user_id: int):
        wishlist_items = db.query(WishlistItem).filter(
            WishlistItem.user_id == user_id
        ).all()
        
        return {
            "items": wishlist_items,
            "total_items": len(wishlist_items)
        }

    def add_to_wishlist(self, db: Session, user_id: int, item: WishlistItemCreate):
        # Check if product exists
        product = db.query(Product).filter(
            Product.id == item.product_id,
            Product.is_active == True
        ).first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        # Check if already in wishlist
        existing_item = db.query(WishlistItem).filter(
            WishlistItem.user_id == user_id,
            WishlistItem.product_id == item.product_id
        ).first()
        
        if existing_item:
            raise HTTPException(status_code=400, detail="Product already in wishlist")
        
        wishlist_item = WishlistItem(
            user_id=user_id,
            product_id=item.product_id
        )
        
        db.add(wishlist_item)
        db.commit()
        db.refresh(wishlist_item)
        
        return wishlist_item

    def remove_from_wishlist(self, db: Session, user_id: int, item_id: int):
        wishlist_item = db.query(WishlistItem).filter(
            WishlistItem.id == item_id,
            WishlistItem.user_id == user_id
        ).first()
        
        if not wishlist_item:
            raise HTTPException(status_code=404, detail="Wishlist item not found")
        
        db.delete(wishlist_item)
        db.commit()
        
        return {"message": "Item removed from wishlist"}

    def remove_product_from_wishlist(self, db: Session, user_id: int, product_id: int):
        wishlist_item = db.query(WishlistItem).filter(
            WishlistItem.product_id == product_id,
            WishlistItem.user_id == user_id
        ).first()
        
        if not wishlist_item:
            raise HTTPException(status_code=404, detail="Product not in wishlist")
        
        db.delete(wishlist_item)
        db.commit()
        
        return {"message": "Product removed from wishlist"}

    def check_wishlist_status(self, db: Session, user_id: int, product_id: int):
        wishlist_item = db.query(WishlistItem).filter(
            WishlistItem.product_id == product_id,
            WishlistItem.user_id == user_id
        ).first()
        
        return {"in_wishlist": wishlist_item is not None}

wishlist_service = WishlistService()
