from fastapi import APIRouter, Depends, BackgroundTasks, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserOut, Token, UserLogin, UserUpdate
from app.schemas.password_reset import ForgotPasswordRequest, VerifyCodeRequest, ResetPasswordRequest
from app.utils.auth import get_current_active_user
from app.core.rate_limiter import RateLimiter
from app.services.auth_service import auth_service

router = APIRouter()

@router.post("/signup", response_model=UserOut, status_code=status.HTTP_201_CREATED, dependencies=[Depends(RateLimiter(times=5, seconds=60))])
def create_user(user: UserCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    return auth_service.create_user(db, user, background_tasks)

@router.post("/login", response_model=Token, dependencies=[Depends(RateLimiter(times=5, seconds=60))])
def login_for_access_token(form_data: UserLogin, db: Session = Depends(get_db)):
    return auth_service.authenticate_user(db, form_data)

@router.get("/me", response_model=UserOut)
def read_users_me(current_user: User = Depends(get_current_active_user)):
    return current_user

@router.put("/me", response_model=UserOut)
def update_user_me(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    return auth_service.update_user(db, current_user, user_update)

@router.post("/forgot-password", dependencies=[Depends(RateLimiter(times=3, seconds=60))])
def forgot_password(
    request: ForgotPasswordRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    return auth_service.forgot_password(db, request, background_tasks)

@router.post("/verify-code", dependencies=[Depends(RateLimiter(times=5, seconds=60))])
def verify_code(request: VerifyCodeRequest, db: Session = Depends(get_db)):
    return auth_service.verify_code(db, request)

@router.post("/reset-password", dependencies=[Depends(RateLimiter(times=5, seconds=60))])
def reset_password(request: ResetPasswordRequest, db: Session = Depends(get_db)):
    return auth_service.reset_password(db, request)