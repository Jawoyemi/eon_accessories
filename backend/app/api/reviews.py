from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.schemas.review import ReviewCreate, ReviewOut, ReviewUpdate
from app.utils.auth import get_current_active_user
from app.services.review_service import review_service
from app.core.cache import CacheManager

router = APIRouter()

@router.get("/", response_model=List[ReviewOut])
def get_all_reviews(
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    return review_service.get_all_reviews(db, skip, limit)

@router.get("/product/{product_id}", response_model=List[ReviewOut])
def get_product_reviews(
    product_id: int,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    return review_service.get_product_reviews(db, product_id, skip, limit)

@router.post("/", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
async def create_review(
    review_data: ReviewCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    review = review_service.create_review(db, current_user.id, review_data, current_user)
    await CacheManager.clear_product_cache(review_data.product_id)
    return review

@router.put("/{review_id}", response_model=ReviewOut)
async def update_review(
    review_id: int,
    review_update: ReviewUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    review = review_service.update_review(db, current_user.id, review_id, review_update, current_user)
    await CacheManager.clear_product_cache(review.product_id)
    return review

@router.delete("/{review_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_review(
    review_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Get product_id before deletion
    from app.models.review import Review
    review = db.query(Review).filter(Review.id == review_id).first()
    product_id = review.product_id if review else None
    
    result = review_service.delete_review(db, current_user.id, review_id)
    
    if product_id:
        await CacheManager.clear_product_cache(product_id)
    
    return result

@router.get("/my-reviews", response_model=List[ReviewOut])
def get_user_reviews(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return review_service.get_user_reviews(db, current_user.id, current_user)