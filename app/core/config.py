# app/core/config.py
import os
from functools import lru_cache

class Settings:
    PROJECT_NAME: str = "ai-search"
    ENV: str = os.getenv("ENV", "local")
    DEBUG: bool = os.getenv("DEBUG", "false").lower() == "true"

    # CORS
    BACKEND_CORS_ORIGINS: list[str] = [
        origin.strip()
        for origin in os.getenv("BACKEND_CORS_ORIGINS", "*").split(",")
    ]

@lru_cache()
def get_settings() -> Settings:
    return Settings()
