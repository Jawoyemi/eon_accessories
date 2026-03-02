from pydantic import BaseModel
from typing import List
from datetime import datetime
from .product import ProductOut

class WishlistItemCreate(BaseModel):
    product_id: int

class WishlistItemOut(BaseModel):
    id: int
    product_id: int
    created_at: datetime
    product: ProductOut
    
    class Config:
        from_attributes = True

class WishlistOut(BaseModel):
    items: List[WishlistItemOut]
    total_items: int