from pathlib import Path
from pydantic_settings import BaseSettings
from functools import lru_cache

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    GEMINI_API_KEY: str
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"
    FIREBASE_PROJECT_ID: str
    FIREBASE_PRIVATE_KEY: str
    FIREBASE_CLIENT_EMAIL: str
    CLOUDINARY_CLOUD_NAME: str
    CLOUDINARY_API_KEY: str
    CLOUDINARY_API_SECRET: str
    GOOGLE_MAPS_API_KEY: str
    ENVIRONMENT: str = "development"
    REDIS_URL: str | None = None
    RATE_LIMIT_REQUESTS_PER_MINUTE: int = 60
    MAX_IMAGE_WIDTH: int = 1920
    MAX_IMAGE_HEIGHT: int = 1080
    IMAGE_QUALITY: int = 85
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,https://nagarauditai.web.app,https://nagarauditai.firebaseapp.com"

    model_config = {
        "env_file": str(BACKEND_DIR / ".env"),
        "env_file_encoding": "utf-8",
        "extra": "ignore",
    }


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
