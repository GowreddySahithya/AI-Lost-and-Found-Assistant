import os
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Application Settings
    ====================
    Parses environment variables from `.env` file or process environment.
    """
    PROJECT_NAME: str = "AI Lost & Found Assistant"
    API_V1_STR: str = "/api"
    
    # CORS Origins parsing
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ]

    # Database Settings
    DATABASE_URL: str = "sqlite:///./sql_app.db"

    # JWT Authentication Config
    SECRET_KEY: str = "development_secret_key_change_in_production_ai_lost_found"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours

    # Upload Settings
    UPLOAD_DIR: str = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "uploads")
    
    # AI Matching Threshold
    MATCH_SIMILARITY_THRESHOLD: float = 0.55  # Confidence threshold for automatic match creation
    
    # Email Settings (SMTP fallback to console logger)
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    EMAILS_FROM_EMAIL: str = "noreply@lostandfound.ai"
    EMAILS_FROM_NAME: str = "AI Lost & Found Assistant"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


settings = Settings()
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
