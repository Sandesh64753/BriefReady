"""Health check response schema."""

from pydantic import BaseModel


class HealthResponse(BaseModel):
    """Public health status without exposing secrets."""

    status: str
    app_name: str
    version: str
    environment: str
    ai_provider: str
    ai_configured: bool
