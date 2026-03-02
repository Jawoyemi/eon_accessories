from fastapi import APIRouter, Depends, HTTPException, Form
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.utils.auth import get_current_user
from app.services.user_service import user_service

router = APIRouter()

# --- Get current user profile ---
@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return user_service.get_me(current_user)

# --- Update current user's profile ---
@router.put("/me")
def update_user(
    first_name: str = Form(...),
    last_name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(""),
    address: str = Form(""),
    city: str = Form(""),
    state: str = Form(""),
    country: str = Form("Nigeria"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile_data = {
        "first_name": first_name,
        "last_name": last_name,
        "email": email,
        "phone": phone,
        "address": address,
        "city": city,
        "state": state,
        "country": country
    }
    # Use current_user.id directly - no IDOR vulnerability
    return user_service.update_user_profile(db, current_user, profile_data)

# --- Change current user's password ---
@router.post("/me/change-password")
def change_password(
    old_password: str = Form(...),
    new_password: str = Form(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Use current_user directly - no IDOR vulnerability
    return user_service.change_password(db, current_user, old_password, new_password)

