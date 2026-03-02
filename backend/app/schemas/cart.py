from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from .product import ProductOut
from .product_variant import ProductVariantOut

class CartItemBase(BaseModel):
    product_id: int
    quantity: int
    variant_id: Optional[int] = None

class CartItemCreate(CartItemBase):
    pass

class CartItemUpdate(BaseModel):
    quantity: int

class CartItemOut(BaseModel):
    id: int
    product_id: int
    variant_id: Optional[int] = None
    quantity: int
    created_at: datetime
    product: ProductOut
    variant: Optional[ProductVariantOut] = None
    
    class Config:
        from_attributes = True

class CartOut(BaseModel):
    items: List[CartItemOut]
    total_items: int
    subtotal: float