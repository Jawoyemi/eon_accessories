"""add_price_to_product_variants

Revision ID: bed40a6ccfac
Revises: 5631a534ba1f
Create Date: 2025-12-17 01:25:55.326878

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'bed40a6ccfac'
down_revision: Union[str, Sequence[str], None] = '5631a534ba1f'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column('product_variants', sa.Column('price', sa.Float(), nullable=True))


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column('product_variants', 'price')
