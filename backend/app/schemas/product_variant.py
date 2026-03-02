from pydantic import BaseModel
from typing import Optional

class ProductVariantBase(BaseModel):
    size: str
    price: Optional[float] = None
    stock_quantity: int
    sku: Optional[str] = None

class ProductVariantCreate(ProductVariantBase):
    pass

class ProductVariantUpdate(BaseModel):
    size: Optional[str] = None
    price: Optional[float] = None
    stock_quantity: Optional[int] = None
    sku: Optional[str] = None

class ProductVariantOut(ProductVariantBase):
    id: int
    product_id: int
    
    class Config:
        from_attributes = True
