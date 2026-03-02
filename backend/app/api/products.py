from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.concurrency import run_in_threadpool
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models.product import Product
from app.schemas.product import ProductOut, ProductCreate, ProductUpdate, PaginatedProducts
from app.utils.auth import admin_required
from app.services.product_service import product_service

from app.core.cache import cache_response, CacheManager
import json

router = APIRouter()

@router.get("/", response_model=PaginatedProducts)
@cache_response(expire=1800, key_prefix="products")
def get_products(
    page: int = 1,
    limit: int = 12,
    category: Optional[str] = None,
    search: Optional[str] = None,
    featured: Optional[bool] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort: str = "newest",
    db: Session = Depends(get_db)
):
    return product_service.get_products(db, page, limit, category, search, featured, min_price, max_price, sort)

@router.get("/categories")
@cache_response(expire=3600, key_prefix="products")
def get_categories(db: Session = Depends(get_db)):
    return product_service.get_categories(db)

@router.get("/{product_id}", response_model=ProductOut)
@cache_response(expire=3600, key_prefix="product")
def get_product(product_id: int, db: Session = Depends(get_db)):
    return product_service.get_product_details(db, product_id)

@router.post("/", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
async def create_product(
    product: ProductCreate,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):
    new_product = await run_in_threadpool(product_service.create_product, db, product.dict())
    await CacheManager.clear_product_cache()
    return new_product

@router.put("/{product_id}", response_model=ProductOut)
async def update_product(
    product_id: int,
    product_update: ProductUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):
    update_data = product_update.dict(exclude_unset=True)
    updated_product = await run_in_threadpool(product_service.update_product, db, product_id, update_data)
    await CacheManager.clear_product_cache(product_id)
    return updated_product

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):
    result = await run_in_threadpool(product_service.delete_product, db, product_id)
    await CacheManager.clear_product_cache(product_id)
    return result