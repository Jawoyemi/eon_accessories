from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.user import User
from app.utils.auth import hash_password, verify_password
import re

class UserService:
    def get_me(self, current_user: User):
        return {
            "id": current_user.id,
            "email": current_user.email,
            "first_name": current_user.first_name,
            "last_name": current_user.last_name,
            "phone": current_user.phone,
            "address": current_user.address,
            "city": current_user.city,
            "state": current_user.state,
            "country": current_user.country,
            "is_admin": current_user.is_admin,
            "is_active": current_user.is_active,
            "created_at": current_user.created_at,
            "updated_at": current_user.updated_at,
        }

    def update_user_profile(self, db: Session, current_user: User, profile_data: dict):
        """Update the current user's profile - no IDOR vulnerability"""
        user = db.query(User).filter(User.id == current_user.id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
            
        for key, value in profile_data.items():
            setattr(user, key, value)
            
        db.commit()
        db.refresh(user)
        return self.get_me(user)

    def change_password(self, db: Session, current_user: User, old_password: str, new_password: str):
        """Change the current user's password with validation"""
        # Verify old password
        if not verify_password(old_password, current_user.hashed_password):
            raise HTTPException(status_code=400, detail="Wrong old password")
        
        # Validate new password strength
        if len(new_password) < 8:
            raise HTTPException(status_code=400, detail="Password must be at least 8 characters long")
        if not re.search(r'[A-Z]', new_password):
            raise HTTPException(status_code=400, detail="Password must contain at least one uppercase letter")
        if not re.search(r'[a-z]', new_password):
            raise HTTPException(status_code=400, detail="Password must contain at least one lowercase letter")
        if not re.search(r'\d', new_password):
            raise HTTPException(status_code=400, detail="Password must contain at least one number")
            
        current_user.hashed_password = hash_password(new_password)
        db.commit()
        return {"message": "Password changed successfully"}

user_service = UserService()

