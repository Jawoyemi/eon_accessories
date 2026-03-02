import os
import logging
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.api import auth, products, cart, wishlist, orders, admin, reviews, users, internal, webhooks, payments
from app.database import engine, SessionLocal

logger = logging.getLogger(__name__)

from fastapi.staticfiles import StaticFiles

from alembic.config import Config
from alembic import command

def run_migrations():
    alembic_cfg = Config("alembic.ini")
    command.upgrade(alembic_cfg, "head")



from app.core.redis import close_redis

app = FastAPI(title="Eon Accessories API", version="1.0.0")

@app.exception_handler(Exception)
async def catch_all(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})

@app.on_event("shutdown")
async def shutdown_event():
    await close_redis()

@app.on_event("startup")
async def startup_event():
    # run_migrations()
    pass


from app.core.config import settings

origins = [
    settings.FRONTEND_URL,
    "https://eon-accessories.vercel.app", # Example production URL
    "http://localhost:5173",             # Vite default for local dev
    "http://127.0.0.1:5173",
]
# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files from backend/static
static_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'static')
app.mount("/static", StaticFiles(directory=static_path), name="static")

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(products.router, prefix="/api/products", tags=["Products"])
app.include_router(cart.router, prefix="/api/cart", tags=["Cart"])
app.include_router(wishlist.router, prefix="/api/wishlist", tags=["Wishlist"])
app.include_router(orders.router, prefix="/api/orders", tags=["Orders"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(reviews.router, prefix="/api/reviews", tags=["Reviews"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(internal.router, prefix="/api/internal", tags=["Internal"])
app.include_router(webhooks.router, prefix="/api/webhooks", tags=["Webhooks"])
app.include_router(payments.router, prefix="/api/payments", tags=["Payments"])
@app.get("/")
def root():
    return {"message": "Eon Accessories API"}

@app.get("/health")
def health_check():
    from sqlalchemy import text
    db = None
    try:
        db = SessionLocal()
        db.execute(text("SELECT 1"))
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        return JSONResponse(status_code=503, content={"status": "unhealthy", "database": "disconnected"})
    finally:
        if db is not None:
            db.close()