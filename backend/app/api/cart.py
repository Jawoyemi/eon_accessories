from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.schemas.cart import CartItemCreate, CartItemUpdate, CartItemOut, CartOut
from app.utils.auth import get_current_active_user
from app.core.rate_limiter import RateLimiter
from app.services.cart_service import cart_service

router = APIRouter()

@router.get("/", response_model=CartOut)
def get_cart(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return cart_service.get_cart(db, current_user.id)

@router.post("/", response_model=CartItemOut, status_code=status.HTTP_201_CREATED, dependencies=[Depends(RateLimiter(times=30, seconds=60))])
def add_to_cart(
    item: CartItemCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return cart_service.add_to_cart(db, current_user.id, item)

@router.put("/{item_id}", response_model=CartItemOut)
def update_cart_item(
    item_id: int,
    item_update: CartItemUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return cart_service.update_cart_item(db, current_user.id, item_id, item_update)

@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_from_cart(
    item_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return cart_service.remove_from_cart(db, current_user.id, item_id)

@router.delete("/", status_code=status.HTTP_204_NO_CONTENT)
def clear_cart(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return cart_service.clear_cart(db, current_user.id)