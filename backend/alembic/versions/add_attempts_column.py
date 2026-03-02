"""Add attempts column to password_resets

Revision ID: add_attempts_column
Revises: prod_indexes_001
Create Date: 2026-01-20

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'add_attempts_column'
down_revision = 'prod_indexes_001'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column('password_resets', sa.Column('attempts', sa.Integer(), nullable=True, server_default='0'))


def downgrade() -> None:
    op.drop_column('password_resets', 'attempts')
