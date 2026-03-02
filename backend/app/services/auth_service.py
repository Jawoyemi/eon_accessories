from datetime import datetime, timedelta
import secrets
from sqlalchemy.orm import Session
from fastapi import HTTPException, status, BackgroundTasks
from app.models.user import User
from app.models.password_reset import PasswordReset
from app.schemas.user import UserCreate, UserLogin, UserUpdate
from app.schemas.password_reset import ForgotPasswordRequest, VerifyCodeRequest, ResetPasswordRequest
from app.utils.auth import verify_password, get_password_hash, create_access_token
from app.utils.email import send_reset_email
from app.core.config import settings

class AuthService:
    def create_user(self, db: Session, user: UserCreate):
        # Check if user exists
        db_user = db.query(User).filter(User.email == user.email).first()
        if db_user:
            raise HTTPException(
                status_code=400,
                detail="Email already registered"
            )
        
        # Create new user
        hashed_password = get_password_hash(user.password)
        
        # Check if this is the first user to make them admin
        user_count = db.query(User).count()
        is_admin = True if user_count == 0 else False
        
        db_user = User(
            email=user.email,
            first_name=user.first_name,
            last_name=user.last_name,
            hashed_password=hashed_password,
            phone=user.phone,
            address=user.address,
            city=user.city,
            state=user.state,
            country=user.country,
            is_admin=is_admin
        )
        
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        
        return db_user

    def authenticate_user(self, db: Session, form_data: UserLogin):
        # Authenticate user
        user = db.query(User).filter(User.email == form_data.email).first()
        if not user or not verify_password(form_data.password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Inactive user"
            )
        
        # Create access token
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user.email, "is_admin": user.is_admin}, expires_delta=access_token_expires
        )
        
        return {
            "access_token": access_token, 
            "token_type": "bearer",
            "user": user
        }

    def forgot_password(self, db: Session, request: ForgotPasswordRequest, background_tasks: BackgroundTasks):
        user = db.query(User).filter(User.email == request.email).first()
        if not user:
            # Don't reveal that the user doesn't exist
            return {"message": "If the email exists, a code has been sent."}

        # Generate 6-digit code using cryptographically secure RNG
        code = str(secrets.randbelow(900000) + 100000)
        
        # Save to DB
        reset_entry = PasswordReset(
            user_id=user.id,
            code=code,
            expires_at=datetime.utcnow() + timedelta(minutes=10)
        )
        db.add(reset_entry)
        db.commit()

        # Send email
        background_tasks.add_task(send_reset_email, user.email, code)

        return {"message": "A code has been sent to your email."}

    def verify_code(self, db: Session, request: VerifyCodeRequest):
        user = db.query(User).filter(User.email == request.email).first()
        if not user:
            raise HTTPException(status_code=400, detail="Invalid code")

        # Get the latest non-used reset entry for this user
        reset_entry = db.query(PasswordReset).filter(
            PasswordReset.user_id == user.id,
            PasswordReset.is_used == False,
            PasswordReset.expires_at > datetime.utcnow()
        ).order_by(PasswordReset.created_at.desc()).first()

        if not reset_entry:
            raise HTTPException(status_code=400, detail="Invalid reset code found. Please request a new one.")
        
        # Check attempt count (brute force protection)
        if not hasattr(reset_entry, 'attempts'):
            reset_entry.attempts = 0
        
        # If code doesn't match, increment attempts
        if reset_entry.code != request.code:
            reset_entry.attempts = (reset_entry.attempts or 0) + 1
            
            # After 3 failed attempts, invalidate the code
            if reset_entry.attempts >= 3:
                reset_entry.is_used = True  # Invalidate
                db.commit()
                raise HTTPException(status_code=400, detail="Too many failed attempts. Please request a new code.")
            
            db.commit()
            remaining = 3 - reset_entry.attempts
            raise HTTPException(status_code=400, detail=f"Invalid code. {remaining} attempt(s) remaining.")

        return {"message": "Code verified"}

    def reset_password(self, db: Session, request: ResetPasswordRequest):
        user = db.query(User).filter(User.email == request.email).first()
        if not user:
            raise HTTPException(status_code=400, detail="Invalid request")

        # Get the latest non-used reset entry
        reset_entry = db.query(PasswordReset).filter(
            PasswordReset.user_id == user.id,
            PasswordReset.is_used == False,
            PasswordReset.expires_at > datetime.utcnow()
        ).order_by(PasswordReset.created_at.desc()).first()

        if not reset_entry:
            raise HTTPException(status_code=400, detail="No valid reset code found. Please request a new one.")
        
        # Check if code matches (with brute force protection)
        if reset_entry.code != request.code:
            reset_entry.attempts = (reset_entry.attempts or 0) + 1
            
            if reset_entry.attempts >= 3:
                reset_entry.is_used = True
                db.commit()
                raise HTTPException(status_code=400, detail="Too many failed attempts. Please request a new code.")
            
            db.commit()
            remaining = 3 - reset_entry.attempts
            raise HTTPException(status_code=400, detail=f"Invalid code. {remaining} attempt(s) remaining.")

        # Update password
        user.hashed_password = get_password_hash(request.new_password)
        reset_entry.is_used = True
        
        db.commit()

        return {"message": "Password reset successfully"}

    def update_user(self, db: Session, current_user: User, user_update: UserUpdate):
        if user_update.email is not None:
            current_user.email = user_update.email
        if user_update.first_name is not None:
            current_user.first_name = user_update.first_name
        if user_update.last_name is not None:
            current_user.last_name = user_update.last_name
        if user_update.phone is not None:
            current_user.phone = user_update.phone
        if user_update.address is not None:
            current_user.address = user_update.address
        if user_update.city is not None:
            current_user.city = user_update.city
        if user_update.state is not None:
            current_user.state = user_update.state
        if user_update.country is not None:
            current_user.country = user_update.country
        
        db.commit()
        db.refresh(current_user)
        
        return current_user

auth_service = AuthService()
