from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from app.models.order import Order, OrderStatus
from app.models.product import Product
from app.models.user import User

class AdminService:
    def get_dashboard_stats(self, db: Session):
        # Order stats
        total_orders = db.query(Order).count()
        pending_orders = db.query(Order).filter(Order.status == OrderStatus.PENDING).count()
        paid_orders = db.query(Order).filter(Order.status == OrderStatus.PAID).count()
        delivered_orders = db.query(Order).filter(Order.status == OrderStatus.DELIVERED).count()
        
        # Revenue stats
        total_revenue = db.query(func.sum(Order.total)).filter(
            Order.status.in_([OrderStatus.PAID, OrderStatus.DELIVERED])
        ).scalar() or 0
        
        # This month's revenue
        this_month = datetime.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        monthly_revenue = db.query(func.sum(Order.total)).filter(
            Order.status.in_([OrderStatus.PAID, OrderStatus.DELIVERED]),
            Order.created_at >= this_month
        ).scalar() or 0
        
        # Product stats
        total_products = db.query(Product).filter(Product.is_active == True).count()
        out_of_stock = db.query(Product).filter(
            Product.is_active == True,
            Product.stock_quantity <= 0
        ).count()
        
        # User stats
        total_users = db.query(User).filter(User.is_admin == False).count()
        
        # Sales chart data (last 7 days)
        sales_data = []
        for i in range(6, -1, -1):
            date = (datetime.now() - timedelta(days=i)).date()
            date_start = datetime.combine(date, datetime.min.time())
            date_end = datetime.combine(date, datetime.max.time())
            
            day_revenue = db.query(func.sum(Order.total)).filter(
                Order.status.in_([OrderStatus.PAID, OrderStatus.DELIVERED]),
                Order.created_at >= date_start,
                Order.created_at <= date_end
            ).scalar() or 0
            
            sales_data.append({
                "date": date.strftime("%a"),
                "revenue": float(day_revenue)
            })

        return {
            "orders": {
                "total": total_orders,
                "pending": pending_orders,
                "paid": paid_orders,
                "delivered": delivered_orders
            },
            "revenue": {
                "total": total_revenue,
                "monthly": monthly_revenue
            },
            "products": {
                "total": total_products,
                "out_of_stock": out_of_stock
            },
            "users": {
                "total": total_users
            },
            "sales_chart": sales_data
        }

    def get_all_users(self, db: Session, skip: int = 0, limit: int = 50, search: Optional[str] = None):
        query = db.query(User).filter(User.is_admin == False)
        
        if search:
            search_filter = f"%{search}%"
            query = query.filter(
                (User.email.ilike(search_filter)) | 
                (User.first_name.ilike(search_filter)) | 
                (User.last_name.ilike(search_filter))
            )
            
        users = query.order_by(User.created_at.desc()).offset(skip).limit(limit).all()
        
        # Add order count and total spent for each user
        for user in users:
            order_stats = db.query(
                func.count(Order.id),
                func.sum(Order.total)
            ).filter(
                Order.user_id == user.id,
                Order.status.in_([OrderStatus.PAID, OrderStatus.DELIVERED, OrderStatus.SHIPPED])
            ).first()
            
            user.order_count = order_stats[0] or 0
            user.total_spent = float(order_stats[1] or 0)
            
        return users

    def toggle_user_block(self, db: Session, user_id: int):
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return None
            
        user.is_active = not user.is_active
        db.commit()
        db.refresh(user)
        return user

admin_service = AdminService()
