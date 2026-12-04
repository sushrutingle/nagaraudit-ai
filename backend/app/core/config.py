from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    GEMINI_API_KEY: str
    FIREBASE_PROJECT_ID: str
    FIREBASE_PRIVATE_KEY: str
    FIREBASE_CLIENT_EMAIL: str
    GCS_BUCKET_NAME: str = "nagaraudit-photos"
    GOOGLE_MAPS_API_KEY: str
    ENVIRONMENT: str = "development"
    REDIS_URL: str | None = None
    RATE_LIMIT_REQUESTS_PER_MINUTE: int = 60
    MAX_IMAGE_WIDTH: int = 1920
    MAX_IMAGE_HEIGHT: int = 1080
    IMAGE_QUALITY: int = 85

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()