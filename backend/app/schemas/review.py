from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ReviewBase(BaseModel):
    rating: int  # 1-5
    title: Optional[str] = None
    comment: Optional[str] = None

class ReviewCreate(ReviewBase):
    product_id: int

class ReviewUpdate(ReviewBase):
    rating: Optional[int] = None

class ReviewOut(ReviewBase):
    id: int
    user_id: int
    product_id: int
    is_verified_purchase: bool
    created_at: datetime
    user_name: str
    product_name: Optional[str] = None
    
    class Config:
        from_attributes = True