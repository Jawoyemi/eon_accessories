from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Enum, Text, func
from sqlalchemy.orm import relationship
from app.database import Base
import enum

class OrderStatus(enum.Enum):
    PENDING = "pending"
    PAID = "paid"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class PaymentMethod(enum.Enum):
    BANK_TRANSFER = "bank_transfer"

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    order_number = Column(String, unique=True, index=True, nullable=True) # Will be persistent
    status = Column(Enum(OrderStatus), default=OrderStatus.PENDING)
    payment_method = Column(Enum(PaymentMethod), default=PaymentMethod.BANK_TRANSFER)
    
    # Shipping Info
    shipping_first_name = Column(String, nullable=False)
    shipping_last_name = Column(String, nullable=False)
    shipping_phone = Column(String, nullable=False)
    shipping_address = Column(String, nullable=True)
    shipping_city = Column(String, nullable=False)
    shipping_state = Column(String, nullable=False)
    shipping_country = Column(String, default="Nigeria")
    
    # Payment Info (Bank Transfer)
    bank_name = Column(String, nullable=True)
    account_number = Column(String, nullable=True)
    transfer_reference = Column(String, nullable=True)
    transfer_amount = Column(Float, nullable=True)
    transfer_date = Column(DateTime, nullable=True)
    
    # Order totals
    subtotal = Column(Float, nullable=False)
    tax = Column(Float, default=0.0)
    shipping_cost = Column(Float, default=0.0)
    total = Column(Float, nullable=False)
    
    # Notes
    order_notes = Column(Text, nullable=True)
    admin_notes = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    paid_at = Column(DateTime, nullable=True)
    shipped_at = Column(DateTime, nullable=True)
    delivered_at = Column(DateTime, nullable=True)

    # Relationships
    user = relationship("User", back_populates="orders")
    order_items = relationship("OrderItem", back_populates="order")

    @staticmethod
    def generate_order_number(order_id: int) -> str:
        """Helper to generate a unique order reference like EON-10018-XY"""
        import random
        import string
        
        state = random.getstate()
        random.seed(order_id)
        suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=2))
        random.setstate(state)
        
        return f"EON-{order_id + 10000}-{suffix}"

class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    variant_id = Column(Integer, ForeignKey("product_variants.id"), nullable=True)
    quantity = Column(Integer, nullable=False)
    price_at_time = Column(Float, nullable=False)  # Price when ordered
    
    # Relationships
    order = relationship("Order", back_populates="order_items")
    product = relationship("Product", back_populates="order_items")
    variant = relationship("ProductVariant", back_populates="order_items")
