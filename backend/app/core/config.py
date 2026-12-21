import os
from typing import List
from pydantic_settings import BaseSettings

_BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
_ENV_FILE = os.path.join(_BASE_DIR, ".env")

class Settings(BaseSettings):
    HOST: str = "127.0.0.1"
    PORT: int = 8000
    DEBUG: bool = True
    ENVIRONMENT: str = "development"
    DATABASE_URL: str = "sqlite:///./resolveiq.db"
    ALLOW_SQLITE_FALLBACK: bool = True
    SECRET_KEY: str = "resolveiq_super_secret_jwt_key_change_in_production_2026_xyz987"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    GEMINI_API_KEY: str = ""
    UPLOAD_DIR: str = os.path.join(_BASE_DIR, "uploads")
    MAX_FILE_SIZE_MB: int = 10
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000"

    class Config:
        env_file = _ENV_FILE if os.path.exists(_ENV_FILE) else ".env"
        env_file_encoding = "utf-8"
        extra = "allow"

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

settings = Settings()
