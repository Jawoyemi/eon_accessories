from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.schemas.wishlist import WishlistItemCreate, WishlistItemOut, WishlistOut
from app.utils.auth import get_current_active_user
from app.services.wishlist_service import wishlist_service

router = APIRouter()

@router.get("/", response_model=WishlistOut)
def get_wishlist(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return wishlist_service.get_wishlist(db, current_user.id)

@router.post("/", response_model=WishlistItemOut, status_code=status.HTTP_201_CREATED)
def add_to_wishlist(
    item: WishlistItemCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return wishlist_service.add_to_wishlist(db, current_user.id, item)

@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_from_wishlist(
    item_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return wishlist_service.remove_from_wishlist(db, current_user.id, item_id)

@router.delete("/product/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_product_from_wishlist(
    product_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return wishlist_service.remove_product_from_wishlist(db, current_user.id, product_id)

@router.get("/check/{product_id}")
def check_wishlist_status(
    product_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return wishlist_service.check_wishlist_status(db, current_user.id, product_id)