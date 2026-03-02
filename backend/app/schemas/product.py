from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class ProductBase(BaseModel):
    name: str
    description: str
    price: float
    category: str
    image_url: str
    image_alt: Optional[str] = None
    stock_quantity: int = 0
    sku: Optional[str] = None
    material: Optional[str] = None
    color: Optional[str] = None
    size: Optional[str] = None
    is_featured: bool = False
    is_reversible: bool = False
    has_wrap: bool = False

class ProductCreate(ProductBase):
    pass

class ProductUpdate(ProductBase):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    stock_quantity: Optional[int] = None
    is_reversible: Optional[bool] = None
    has_wrap: Optional[bool] = None

class ProductOut(ProductBase):
    id: int
    in_stock: bool
    is_active: bool
    created_at: datetime
    average_rating: Optional[float] = None
    review_count: int = 0
    variants: List['ProductVariantOut'] = []
    
    class Config:
        from_attributes = True

class PaginatedProducts(BaseModel):
    products: List[ProductOut]
    total: int
    page: int
    limit: int
    pages: int

# Import here to avoid circular dependency
from app.schemas.product_variant import ProductVariantOut
ProductOut.model_rebuild()
