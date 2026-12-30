from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # Database - REQUIRED, no default
    DATABASE_URL: str
    
    # Security - REQUIRED, no defaults for sensitive values
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # Email Settings - REQUIRED
    MAIL_USERNAME: str
    MAIL_PASSWORD: str
    MAIL_FROM: str
    MAIL_TRANSPORT: str = "smtp"
    MAIL_PORT: int = 465
    MAIL_SERVER: str = "smtp.gmail.com"
    MAIL_STARTTLS: bool = False
    MAIL_SSL_TLS: bool = True
    USE_CREDENTIALS: bool = True
    VALIDATE_CERTS: bool = True
    
    # Redis Settings
    REDIS_URL: str = "redis://localhost:6379"

    # Durable product image storage. The secret key is used only by the API.
    SUPABASE_URL: Optional[str] = None
    SUPABASE_SERVICE_ROLE_KEY: Optional[str] = None
    SUPABASE_STORAGE_BUCKET: str = "product-images"

    # Frontend Settings
    FRONTEND_URL: str = "http://localhost:5173"
    APP_ENV: str = "development"
    CORS_ALLOWED_ORIGINS: str = ""

    # Paystack Settings - REQUIRED
    PAYSTACK_SECRET_KEY: str

    # Internal Service Security
    INTERNAL_API_KEY: str

    # Payment Service Proxy
    PAYMENT_SERVICE_URL: str = "http://localhost:8080"
    PAYMENT_API_KEY: str

    # File Upload Settings (in bytes)
    PRODUCT_IMAGE_MAX_SIZE: int = 2 * 1024 * 1024  # 2MB
    RECEIPT_MAX_SIZE: int = 1 * 1024 * 1024        # 1MB

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()
