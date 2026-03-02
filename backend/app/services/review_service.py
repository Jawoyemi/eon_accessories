from sqlalchemy.orm import Session, selectinload
from fastapi import HTTPException
from app.models.review import Review
from app.models.product import Product
from app.models.order import Order, OrderItem
from app.schemas.review import ReviewCreate, ReviewUpdate

class ReviewService:
    def get_all_reviews(self, db: Session, skip: int = 0, limit: int = 20):
        # This is for public high-rated reviews
        reviews = db.query(Review).options(selectinload(Review.user)).filter(Review.rating >= 4).order_by(Review.created_at.desc()).offset(skip).limit(limit).all()
        for review in reviews:
            review.user_name = f"{review.user.first_name} {review.user.last_name}"
        return reviews

    def get_admin_reviews(self, db: Session, skip: int = 0, limit: int = 50):
        # This is for admin to see ALL reviews
        reviews = db.query(Review).options(selectinload(Review.user), selectinload(Review.product)).order_by(Review.created_at.desc()).offset(skip).limit(limit).all()
        for review in reviews:
            review.user_name = f"{review.user.first_name} {review.user.last_name}"
            # Also include product name for convenience
            review.product_name = review.product.name
        return reviews

    def get_product_reviews(self, db: Session, product_id: int, skip: int = 0, limit: int = 20):
        reviews = db.query(Review).options(selectinload(Review.user)).filter(
            Review.product_id == product_id
        ).offset(skip).limit(limit).all()
        for review in reviews:
            review.user_name = f"{review.user.first_name} {review.user.last_name}"
        return reviews

    def create_review(self, db: Session, user_id: int, review_data: ReviewCreate, user):
        # Check if product exists
        product = db.query(Product).filter(Product.id == review_data.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        # Check if user already reviewed this product
        existing_review = db.query(Review).filter(
            Review.user_id == user_id,
            Review.product_id == review_data.product_id
        ).first()
        
        if existing_review:
            raise HTTPException(status_code=400, detail="You have already reviewed this product")
        
        # Check if user purchased this product (required to drop review)
        has_purchased = db.query(OrderItem).join(Order).filter(
            Order.user_id == user_id,
            OrderItem.product_id == review_data.product_id
        ).first()

        if not has_purchased:
            raise HTTPException(status_code=403, detail="You must purchase this product before you can review it.")
        
        review = Review(
            user_id=user_id,
            product_id=review_data.product_id,
            rating=review_data.rating,
            title=review_data.title,
            comment=review_data.comment,
            is_verified_purchase=has_purchased is not None
        )
        
        db.add(review)
        db.commit()
        db.refresh(review)
        
        review.user_name = f"{user.first_name} {user.last_name}"
        
        return review

    def update_review(self, db: Session, user_id: int, review_id: int, review_update: ReviewUpdate, user):
        review = db.query(Review).filter(
            Review.id == review_id,
            Review.user_id == user_id
        ).first()
        
        if not review:
            raise HTTPException(status_code=404, detail="Review not found")
        
        update_data = review_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(review, field, value)
        
        db.commit()
        db.refresh(review)
        
        review.user_name = f"{user.first_name} {user.last_name}"
        
        return review

    def delete_review(self, db: Session, user_id: int, review_id: int):
        review = db.query(Review).filter(
            Review.id == review_id,
            Review.user_id == user_id
        ).first()
        
        if not review:
            raise HTTPException(status_code=404, detail="Review not found or not authorized")
        
        db.delete(review)
        db.commit()
        
        return {"message": "Review deleted successfully"}

    def admin_delete_review(self, db: Session, review_id: int):
        review = db.query(Review).filter(Review.id == review_id).first()
        
        if not review:
            raise HTTPException(status_code=404, detail="Review not found")
        
        db.delete(review)
        db.commit()
        
        return {"message": "Review deleted successfully by admin"}

    def get_user_reviews(self, db: Session, user_id: int, user):
        reviews = db.query(Review).options(selectinload(Review.user)).filter(Review.user_id == user_id).all()
        for review in reviews:
            review.user_name = f"{user.first_name} {user.last_name}"
        return reviews

review_service = ReviewService()
