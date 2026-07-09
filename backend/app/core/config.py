"""
Application configuration.
Loads environment variables using pydantic-settings.
Never hardcode secrets here - always read from .env
"""
from functools import lru_cache
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    APP_ENV: str = "development"
    APP_NAME: str = "AI-First CRM - HCP Module"

    DATABASE_URL: str = "postgresql+psycopg2://hcp_user:hcp_password@localhost:5432/hcp_crm"

    GROQ_API_KEY: str = ""
    GROQ_DEFAULT_MODEL: str = "gemma2-9b-it"
    GROQ_ADVANCED_MODEL: str = "llama-3.3-70b-versatile"

    BACKEND_CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"
    SECRET_KEY: str = "dev-secret-key"
    UPLOAD_DIR: str = "uploads"

    @property
    def cors_origins(self) -> List[str]:
        return [o.strip() for o in self.BACKEND_CORS_ORIGINS.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
