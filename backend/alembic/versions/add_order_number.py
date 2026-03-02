"""Add order_number to orders

Revision ID: add_order_number
Revises: add_attempts_column
Create Date: 2026-01-20

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.orm import Session
from sqlalchemy import text


# revision identifiers, used by Alembic.
revision = 'add_order_number'
down_revision = 'add_attempts_column'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # 1. Add column as nullable initially
    op.add_column('orders', sa.Column('order_number', sa.String(), nullable=True))
    op.create_index(op.f('ix_orders_order_number'), 'orders', ['order_number'], unique=True)

    # 2. Data migration: Populate existing orders
    # We'll use a raw SQL approach to be safe and consistent with the generation logic
    bind = op.get_bind()
    session = Session(bind=bind)
    
    # We need to import the generation logic or replicate it here
    # Replication is safer to avoid dependency on app code in migrations
    import random
    import string

    orders = session.execute(text("SELECT id FROM orders")).fetchall()
    for order in orders:
        order_id = order[0]
        
        # Replicate Generate logic
        state = random.getstate()
        random.seed(order_id)
        suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=2))
        random.setstate(state)
        order_num = f"EON-{order_id + 10000}-{suffix}"
        
        session.execute(
            text("UPDATE orders SET order_number = :num WHERE id = :id"),
            {"num": order_num, "id": order_id}
        )
    
    session.commit()

    # 3. (Optional) Make it non-nullable if desired, but nullable=True is safer for now 
    # since new orders are populated in two steps.


def downgrade() -> None:
    op.drop_index(op.f('ix_orders_order_number'), table_name='orders')
    op.drop_column('orders', 'order_number')
