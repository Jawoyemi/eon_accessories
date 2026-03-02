from sqlalchemy import Column, Integer, String, Float, Text, Boolean, DateTime, func
from sqlalchemy.orm import relationship
from app.database import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    description = Column(Text, nullable=False)
    price = Column(Float, nullable=False)
    category = Column(String, nullable=False, index=True)
    image_url = Column(String, nullable=False)
    image_alt = Column(String, nullable=True)
    in_stock = Column(Boolean, default=True)
    stock_quantity = Column(Integer, default=0)
    sku = Column(String, unique=True, nullable=True)
    material = Column(String, nullable=True)  # Silk, Satin, etc.
    color = Column(String, nullable=True)
    size = Column(String, nullable=True)
    is_featured = Column(Boolean, default=False)
    is_reversible = Column(Boolean, default=False)
    has_wrap = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    variants = relationship("ProductVariant", back_populates="product", cascade="all, delete-orphan")
    cart_items = relationship("CartItem", back_populates="product")
    wishlist_items = relationship("WishlistItem", back_populates="product")
    order_items = relationship("OrderItem", back_populates="product")
    reviews = relationship("Review", back_populates="product")
