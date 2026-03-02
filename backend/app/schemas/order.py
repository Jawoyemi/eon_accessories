from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from enum import Enum
from .product import ProductOut
from .product_variant import ProductVariantOut

class OrderStatus(str, Enum):
    PENDING = "pending"
    PAID = "paid"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class PaymentMethod(str, Enum):
    BANK_TRANSFER = "bank_transfer"

class OrderItemCreate(BaseModel):
    product_id: int
    variant_id: Optional[int] = None
    quantity: int

class OrderItemOut(BaseModel):
    id: int
    product_id: int
    variant_id: Optional[int] = None
    quantity: int
    price_at_time: float
    product: ProductOut
    variant: Optional[ProductVariantOut] = None
    
    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    items: List[OrderItemCreate]
    shipping_first_name: str
    shipping_last_name: str
    shipping_phone: str
    shipping_address: Optional[str] = None
    shipping_city: str
    shipping_state: str
    shipping_country: str = "Nigeria"
    order_notes: Optional[str] = None

class BankTransferPayment(BaseModel):
    bank_name: str
    account_number: str
    transfer_reference: Optional[str] = ""
    transfer_amount: float
    transfer_date: Optional[datetime] = None
    payment_proof_url: Optional[str] = None

from .user import UserOut

class OrderOut(BaseModel):
    id: int
    order_number: str
    user_id: int
    user: Optional[UserOut] = None
    status: OrderStatus
    payment_method: PaymentMethod
    shipping_first_name: str
    shipping_last_name: str
    shipping_phone: str
    shipping_address: Optional[str] = None
    shipping_city: str
    shipping_state: str
    shipping_country: str
    subtotal: float
    tax: float
    shipping_cost: float
    total: float
    order_notes: Optional[str]
    admin_notes: Optional[str]
    created_at: datetime
    paid_at: Optional[datetime]
    delivered_at: Optional[datetime]
    order_items: List[OrderItemOut]
    bank_name: Optional[str] = None
    account_number: Optional[str] = None
    transfer_reference: Optional[str] = None
    transfer_amount: Optional[float] = None
    transfer_date: Optional[datetime] = None
    payment_proof_url: Optional[str] = None
    
    class Config:
        from_attributes = True

class OrderUpdate(BaseModel):
    status: Optional[OrderStatus] = None
    admin_notes: Optional[str] = None
  