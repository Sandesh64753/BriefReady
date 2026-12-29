"""Application settings loaded from environment variables."""

from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Backend configuration. Secrets never leave the backend."""

    app_name: str = "BriefReady API"
    app_version: str = "0.1.0"
    app_env: str = "development"
    allowed_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    llm_provider: Literal["gemini", "groq"] = "groq"
    llm_model: str = "llama-3.3-70b-versatile"
    llm_timeout_seconds: float = 30.0
    rate_limit_per_minute: int = 30
    gemini_api_key: str = ""
    groq_api_key: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @property
    def cors_origins(self) -> list[str]:
        """Parse comma-separated CORS origins."""
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]

    @property
    def active_api_key(self) -> str:
        """Return API key for the active LLM provider."""
        if self.llm_provider == "gemini":
            return self.gemini_api_key.strip()
        if self.llm_provider == "groq":
            return self.groq_api_key.strip()
        return ""

    @property
    def ai_configured(self) -> bool:
        """Return whether an API key is set for the active LLM provider."""
        return bool(self.active_api_key)


@lru_cache
def get_settings() -> Settings:
    """Return cached settings instance."""
    return Settings()
