from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func
from fastapi import HTTPException
from typing import List, Optional
from app.models.product import Product
from app.models.product_variant import ProductVariant
from app.models.order import OrderItem
from app.models.cart import CartItem
from app.models.review import Review
import math

class ProductService:
    def get_products(self, db: Session, page: int = 1, limit: int = 12, 
                     category: Optional[str] = None, search: Optional[str] = None, 
                     featured: Optional[bool] = None, min_price: Optional[float] = None, 
                     max_price: Optional[float] = None, sort: str = "newest"):
        
        # Cap limit to prevent abuse (memory exhaustion)
        limit = min(limit, 100)
        page = max(page, 1)
        
        skip = (page - 1) * limit
        query = db.query(Product).options(joinedload(Product.variants)).filter(Product.is_active == True)
        
        if category:
            query = query.filter(Product.category.ilike(f"%{category}%"))
        
        if search:
            query = query.filter(Product.name.ilike(f"%{search}%"))
        
        if featured is not None:
            query = query.filter(Product.is_featured == featured)

        if min_price is not None:
            query = query.filter(Product.price >= min_price)
        
        if max_price is not None:
            query = query.filter(Product.price <= max_price)

        # Sorting
        if sort == "price_asc":
            query = query.order_by(Product.price.asc())
        elif sort == "price_desc":
            query = query.order_by(Product.price.desc())
        elif sort == "name_asc":
            query = query.order_by(Product.name.asc())
        elif sort == "newest":
            query = query.order_by(Product.created_at.desc())
        else: # discovery (default)
            # Use ID modulo to scatter sequential items and prioritize featured
            query = query.order_by(Product.is_featured.desc(), (Product.id % 4), Product.created_at.desc())
            
        total = query.count()
        products = query.offset(skip).limit(limit).all()
        
        if products:
            product_ids = [p.id for p in products]
            rating_data = db.query(
                Review.product_id,
                func.avg(Review.rating).label('avg_rating'),
                func.count(Review.id).label('review_count')
            ).filter(Review.product_id.in_(product_ids)).group_by(Review.product_id).all()
            
            rating_map = {r.product_id: r for r in rating_data}
            
            for product in products:
                stat = rating_map.get(product.id)
                product.average_rating = float(stat.avg_rating) if stat and stat.avg_rating else None
                product.review_count = stat.review_count if stat else 0
        
        return {
            "products": products,
            "total": total,
            "page": page,
            "limit": limit,
            "pages": math.ceil(total / limit)
        }

    def get_categories(self, db: Session):
        categories = db.query(Product.category).filter(Product.is_active == True).distinct().all()
        return [cat[0] for cat in categories]

    def get_product_details(self, db: Session, product_id: int):
        product = db.query(Product).options(joinedload(Product.variants)).filter(
            Product.id == product_id, 
            Product.is_active == True
        ).first()
        
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        # Add average rating and review count
        rating_data = db.query(
            func.avg(Review.rating).label('avg_rating'),
            func.count(Review.id).label('review_count')
        ).filter(Review.product_id == product.id).first()
        
        product.average_rating = float(rating_data.avg_rating) if rating_data.avg_rating else None
        product.review_count = rating_data.review_count or 0
        
        return product
    def create_product(self, db: Session, product_data: dict, image_url: Optional[str] = None):
        # Add image_url to the dictionary if it exists
        if image_url:
            product_data['image_url'] = image_url
            
        db_product = Product(**product_data)
        db.add(db_product)
        db.commit()
        db.refresh(db_product)
        return db_product

    def update_product(self, db: Session, product_id: int, update_data: dict, image_url: Optional[str] = None):
        db_product = db.query(Product).filter(Product.id == product_id).first()
        if not db_product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        if image_url:
            db_product.image_url = image_url
            
        for field, value in update_data.items():
            if value is not None:
                setattr(db_product, field, value)
        
        db.commit()
        db.refresh(db_product)
        return db_product

    def delete_product(self, db: Session, product_id: int):
        db_product = db.query(Product).filter(Product.id == product_id).first()
        if not db_product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        # Soft delete
        db_product.is_active = False
        db.commit()
        
        return {"message": "Product deleted successfully"}

    def create_variants(self, db: Session, product_id: int, sizes: List[str], stock_quantities: List[int], prices: List[float]):
        # Check if product exists
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")

        existing_variants = (
            db.query(ProductVariant)
            .filter(ProductVariant.product_id == product_id)
            .order_by(ProductVariant.id.asc())
            .all()
        )
        existing_by_size = {}
        stale_variants = []
        for variant in existing_variants:
            if variant.size in existing_by_size:
                stale_variants.append(variant)
            else:
                existing_by_size[variant.size] = variant

        # Upsert incoming variants in place so existing IDs referenced by orders/carts stay intact
        variants = []
        kept_ids = set()
        for size, stock, price in zip(sizes, stock_quantities, prices):
            variant = existing_by_size.get(size)
            if variant:
                variant.stock_quantity = stock
                variant.price = price
            else:
                variant = ProductVariant(
                    product_id=product_id,
                    size=size,
                    stock_quantity=stock,
                    price=price,
                )
                db.add(variant)
            variants.append(variant)
            if variant.id is not None:
                kept_ids.add(variant.id)

        stale_variants.extend(
            variant for variant in existing_by_size.values() if variant.id not in kept_ids
        )
        for variant in stale_variants:
            in_orders = db.query(OrderItem.id).filter(OrderItem.variant_id == variant.id).first() is not None
            in_carts = db.query(CartItem.id).filter(CartItem.variant_id == variant.id).first() is not None
            if in_orders or in_carts:
                # Preserve referenced rows to keep historical orders and active carts valid
                variant.stock_quantity = 0
            else:
                db.delete(variant)

        db.commit()
        for variant in variants:
            db.refresh(variant)

        return variants

    def update_variant(self, db: Session, variant_id: int, stock_quantity: Optional[int] = None, price: Optional[float] = None):
        variant = db.query(ProductVariant).filter(ProductVariant.id == variant_id).first()
        if not variant:
            raise HTTPException(status_code=404, detail="Variant not found")
        
        if stock_quantity is not None:
            variant.stock_quantity = stock_quantity
        if price is not None:
            variant.price = price
            
        db.commit()
        db.refresh(variant)
        return variant

    def delete_variant(self, db: Session, variant_id: int):
        variant = db.query(ProductVariant).filter(ProductVariant.id == variant_id).first()
        if not variant:
            raise HTTPException(status_code=404, detail="Variant not found")
        
        db.delete(variant)
        db.commit()
        return {"message": "Variant deleted successfully"}

product_service = ProductService()
