"""Add production indexes for performance

Revision ID: prod_indexes_001
Revises: 9ee2df293e90
Create Date: 2026-01-20

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'prod_indexes_001'
down_revision = '9ee2df293e90'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Orders indexes for common queries
    op.create_index('ix_orders_user_status', 'orders', ['user_id', 'status'], unique=False)
    op.create_index('ix_orders_created_at', 'orders', ['created_at'], unique=False)
    
    # Order items index for joins
    op.create_index('ix_order_items_order_id', 'order_items', ['order_id'], unique=False)
    
    # Reviews index for product aggregations
    op.create_index('ix_reviews_product_id', 'reviews', ['product_id'], unique=False)
    
    # Password resets for lookup
    op.create_index('ix_password_resets_user_expires', 'password_resets', ['user_id', 'expires_at'], unique=False)
    
    # Cart items for user lookup
    op.create_index('ix_cart_items_user_id', 'cart_items', ['user_id'], unique=False)
    
    # Wishlist items for user lookup  
    op.create_index('ix_wishlist_items_user_id', 'wishlist_items', ['user_id'], unique=False)


def downgrade() -> None:
    op.drop_index('ix_orders_user_status', table_name='orders')
    op.drop_index('ix_orders_created_at', table_name='orders')
    op.drop_index('ix_order_items_order_id', table_name='order_items')
    op.drop_index('ix_reviews_product_id', table_name='reviews')
    op.drop_index('ix_password_resets_user_expires', table_name='password_resets')
    op.drop_index('ix_cart_items_user_id', table_name='cart_items')
    op.drop_index('ix_wishlist_items_user_id', table_name='wishlist_items')
