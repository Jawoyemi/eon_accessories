from fastapi import APIRouter, Depends, HTTPException, Form, UploadFile, File, BackgroundTasks, status
from sqlalchemy.orm import Session
from sqlalchemy import desc
from datetime import datetime
from typing import List, Optional
from app.database import get_db
from app.models.order import Order, OrderStatus
from app.models.product import Product
from app.models.product_variant import ProductVariant
from app.models.user import User
from app.schemas.order import OrderOut, OrderUpdate
from app.schemas.product import ProductOut, ProductUpdate
from app.schemas.product_variant import ProductVariantOut
from app.utils.auth import admin_required
from app.services.admin_service import admin_service
from app.core.cache import CacheManager
from app.services.order_service import order_service
from app.services.product_service import product_service
from app.services.review_service import review_service
from app.schemas.review import ReviewOut
from app.schemas.user import AdminUserOut
import os
import shutil
from app.utils.file_security import generate_unique_filename
from app.core.config import settings

router = APIRouter()

# Dashboard Stats
@router.get("/dashboard")
def get_dashboard_stats(
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    return admin_service.get_dashboard_stats(db)

# Order Management
@router.get("/orders", response_model=List[OrderOut])
def get_all_orders(
    skip: int = 0,
    limit: int = 50,
    status: Optional[OrderStatus] = None,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    query = db.query(Order)
    
    if status:
        query = query.filter(Order.status == status)
    
    orders = query.order_by(desc(Order.created_at)).offset(skip).limit(limit).all()
    return orders

@router.get("/orders/{order_id}", response_model=OrderOut)
def get_admin_order(
    order_id: int,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    order = db.query(Order).filter(Order.id == order_id).first()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    return order



@router.post("/orders/{order_id}/mark-shipped")
def mark_shipped(
    order_id: int,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    return order_service.mark_shipped(db, order_id, background_tasks)

@router.post("/orders/{order_id}/mark-delivered")
def mark_delivered(
    order_id: int,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    return order_service.mark_delivered(db, order_id, background_tasks)

@router.put("/orders/{order_id}")
def update_order(
    order_id: int,
    order_update: OrderUpdate,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    return order_service.update_order(db, order_id, order_update)

@router.delete("/orders/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_order(
    order_id: int,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    return order_service.delete_order(db, order_id)

@router.post("/orders/{order_id}/verify-payment")
def manual_verify_payment(
    order_id: int,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    """Admin forced verification of payment. Mark as paid and reduce stock."""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    reference = f"ADMIN_MANUAL_{current_user.id}_{datetime.utcnow().timestamp()}"
    
    try:
        order_service._process_successful_payment(
            db=db,
            order=order,
            reference=reference,
            bank_name="Admin Manual Verification",
            background_tasks=background_tasks
        )
        return {"status": "success", "message": "Payment verified and stock reduced."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



# User Management
@router.get("/users", response_model=List[AdminUserOut])
def get_all_users(
    skip: int = 0,
    limit: int = 50,
    search: Optional[str] = None,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    return admin_service.get_all_users(db, skip, limit, search)

@router.post("/users/{user_id}/toggle-block")
def toggle_user_block(
    user_id: int,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    user = admin_service.toggle_user_block(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    status_label = "active" if user.is_active else "blocked"
    return {"message": f"User is now {status_label}", "is_active": user.is_active}

# Product Management  
@router.get("/products", response_model=List[ProductOut])
def get_admin_products(
    skip: int = 0,
    limit: int = 50,
    include_inactive: bool = False,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    query = db.query(Product)
    
    if not include_inactive:
        query = query.filter(Product.is_active == True)
    
    products = query.offset(skip).limit(limit).all()
    return products

@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
async def admin_create_product(
    name: str = Form(...),
    description: str = Form(...),
    price: float = Form(...),
    stock_quantity: int = Form(...),
    category: str = Form(...),
    material: Optional[str] = Form(None),
    color: Optional[str] = Form(None),
    size: Optional[str] = Form(None),
    is_featured: bool = Form(False),
    is_reversible: bool = Form(False),
    has_wrap: bool = Form(False),
    is_active: bool = Form(True),
    image: UploadFile = File(None),
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    image_url = None
    if image:
        # Check file size
        image.file.seek(0, os.SEEK_END)
        file_size = image.file.tell()
        image.file.seek(0)
        
        if file_size > settings.PRODUCT_IMAGE_MAX_SIZE:
            raise HTTPException(
                status_code=400, 
                detail=f"Image too large. Maximum size is 2MB"
            )

        os.makedirs("static/products", exist_ok=True)
        # Use secure filename to prevent path traversal
        safe_filename = generate_unique_filename(image.filename)
        file_path = f"static/products/{safe_filename}"
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)
        image_url = "/" + file_path

    product_data = {
        "name": name,
        "description": description,
        "price": price,
        "stock_quantity": stock_quantity,
        "category": category,
        "material": material,
        "color": color,
        "size": size,
        "is_featured": is_featured,
        "is_reversible": is_reversible,
        "has_wrap": has_wrap,
        "is_active": is_active
    }
    
    new_product = product_service.create_product(db, product_data, image_url)
    await CacheManager.clear_product_cache()
    return new_product

@router.get("/products/{product_id}", response_model=ProductOut)
def get_admin_product_details(
    product_id: int,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.put("/products/{product_id}", response_model=ProductOut)
async def admin_update_product(
    product_id: int,
    name: str = Form(None),
    description: str = Form(None),
    price: float = Form(None),
    stock_quantity: int = Form(None),
    material: Optional[str] = Form(None),
    color: Optional[str] = Form(None),
    size: Optional[str] = Form(None),
    is_featured: bool = Form(None),
    is_reversible: Optional[bool] = Form(None),
    has_wrap: Optional[bool] = Form(None),
    is_active: bool = Form(None),
    image: UploadFile = File(None),
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    image_url = None
    if image:
        # Check file size
        image.file.seek(0, os.SEEK_END)
        file_size = image.file.tell()
        image.file.seek(0)
        
        if file_size > settings.PRODUCT_IMAGE_MAX_SIZE:
            raise HTTPException(
                status_code=400, 
                detail=f"Image too large. Maximum size is 2MB"
            )

        os.makedirs("static/products", exist_ok=True)
        # Use secure filename to prevent path traversal
        safe_filename = generate_unique_filename(image.filename)
        file_path = f"static/products/{safe_filename}"
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)
        image_url = "/" + file_path
    
    update_data = {
        "name": name,
        "description": description,
        "price": price,
        "stock_quantity": stock_quantity,
        "material": material,
        "color": color,
        "size": size,
        "is_featured": is_featured,
        "is_reversible": is_reversible,
        "has_wrap": has_wrap,
        "is_active": is_active
    }
    
    # Remove None values
    update_data = {k: v for k, v in update_data.items() if v is not None}
    
    updated_product = product_service.update_product(db, product_id, update_data, image_url)
    await CacheManager.clear_product_cache(product_id)
    return updated_product

@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def admin_delete_product(
    product_id: int,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    result = product_service.delete_product(db, product_id)
    await CacheManager.clear_product_cache(product_id)
    return result

# Product Variant Management
@router.post("/products/{product_id}/variants", response_model=List[ProductVariantOut], status_code=status.HTTP_201_CREATED)
async def create_product_variants(
    product_id: int,
    sizes: List[str] = Form(...),
    stock_quantities: List[int] = Form(...),
    prices: List[float] = Form(...),
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    variants = product_service.create_variants(db, product_id, sizes, stock_quantities, prices)
    await CacheManager.clear_product_cache(product_id)
    return variants

@router.get("/products/{product_id}/variants", response_model=List[ProductVariantOut])
def get_product_variants(
    product_id: int,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    variants = db.query(ProductVariant).filter(
        ProductVariant.product_id == product_id
    ).all()
    
    return variants

@router.put("/variants/{variant_id}", response_model=ProductVariantOut)
async def update_variant(
    variant_id: int,
    stock_quantity: Optional[int] = Form(None),
    price: Optional[float] = Form(None),
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    updated_variant = product_service.update_variant(db, variant_id, stock_quantity, price)
    # Since we don't easily have product_id here without querying, 
    # clearing all product lists is safer.
    await CacheManager.clear_product_cache() 
    return updated_variant

@router.delete("/variants/{variant_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_variant(
    variant_id: int,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    result = product_service.delete_variant(db, variant_id)
    await CacheManager.clear_product_cache()
    return result

# Review Management
@router.get("/reviews", response_model=List[ReviewOut])
def get_admin_reviews(
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    return review_service.get_admin_reviews(db, skip, limit)

@router.delete("/reviews/{review_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_review(
    review_id: int,
    current_user: User = Depends(admin_required),
    db: Session = Depends(get_db)
):
    return review_service.admin_delete_review(db, review_id)
