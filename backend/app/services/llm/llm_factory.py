"""Factory for instantiating the configured LLM provider."""

from app.core.config import Settings
from app.services.llm.base import LLMConfigurationError, LLMProvider
from app.services.llm.gemini_provider import GeminiProvider
from app.services.llm.groq_provider import GroqProvider


def get_llm_provider(settings: Settings) -> LLMProvider:
    """Return an LLMProvider instance based on backend configuration."""
    if settings.llm_provider == "gemini":
        return GeminiProvider(
            api_key=settings.gemini_api_key,
            model_name=settings.llm_model,
            timeout_seconds=settings.llm_timeout_seconds,
        )
    if settings.llm_provider == "groq":
        model = settings.llm_model
        if model.startswith("gemini-"):
            model = "llama-3.3-70b-versatile"
        return GroqProvider(
            api_key=settings.groq_api_key,
            model_name=model,
            timeout_seconds=settings.llm_timeout_seconds,
        )
    raise LLMConfigurationError(f"Unsupported LLM provider: {settings.llm_provider}")
