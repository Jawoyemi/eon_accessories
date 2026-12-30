"""Bootstrap a fresh PostgreSQL database or upgrade an existing one."""

from alembic import command
from alembic.config import Config
from sqlalchemy import inspect, text

from app.database import Base, engine
# Import all models so SQLAlchemy registers every table on Base.metadata.
from app.models.cart import CartItem  # noqa: F401
from app.models.order import Order, OrderItem  # noqa: F401
from app.models.password_reset import PasswordReset  # noqa: F401
from app.models.product import Product  # noqa: F401
from app.models.product_variant import ProductVariant  # noqa: F401
from app.models.review import Review  # noqa: F401
from app.models.transaction import Transaction  # noqa: F401
from app.models.user import User  # noqa: F401
from app.models.wishlist import WishlistItem  # noqa: F401

EXTRA_INDEXES = [
    "CREATE INDEX IF NOT EXISTS ix_orders_user_status ON orders (user_id, status)",
    "CREATE INDEX IF NOT EXISTS ix_orders_created_at ON orders (created_at)",
    "CREATE INDEX IF NOT EXISTS ix_order_items_order_id ON order_items (order_id)",
    "CREATE INDEX IF NOT EXISTS ix_reviews_product_id ON reviews (product_id)",
    "CREATE INDEX IF NOT EXISTS ix_password_resets_user_expires ON password_resets (user_id, expires_at)",
    "CREATE INDEX IF NOT EXISTS ix_cart_items_user_id ON cart_items (user_id)",
    "CREATE INDEX IF NOT EXISTS ix_wishlist_items_user_id ON wishlist_items (user_id)",
]


def main() -> None:
    alembic_cfg = Config("alembic.ini")
    tables = set(inspect(engine).get_table_names())

    if "alembic_version" not in tables:
        existing_tables = tables - {"alembic_version"}
        if existing_tables:
            names = ", ".join(sorted(existing_tables))
            raise RuntimeError(
                "Database has application tables but no Alembic version record. "
                "Refusing to stamp an unknown schema as current. Back up the database, "
                "identify the revision that matches its schema, then run "
                "`alembic stamp <revision>` followed by `alembic upgrade head`. "
                f"Existing tables: {names}"
            )

        print("[bootstrap_db] Fresh database detected; creating schema from SQLAlchemy models...")
        Base.metadata.create_all(bind=engine)
        with engine.begin() as conn:
            for stmt in EXTRA_INDEXES:
                conn.execute(text(stmt))
        command.stamp(alembic_cfg, "head")
        print("[bootstrap_db] Schema created and stamped at Alembic head.")
        return

    print("[bootstrap_db] Existing database detected; running Alembic upgrade head...")
    command.upgrade(alembic_cfg, "head")


if __name__ == "__main__":
    main()
