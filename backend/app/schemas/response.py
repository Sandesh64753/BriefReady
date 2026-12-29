"""API response schemas."""

from pydantic import BaseModel


class RootResponse(BaseModel):
    """Basic API metadata returned at the root endpoint."""

    app_name: str
    version: str
    phase: str
    docs_url: str
    health_url: str


class HealthResponse(BaseModel):
    """Public health status without exposing secrets."""

    status: str
    app_name: str
    version: str
    environment: str
    phase: str
    ai_provider: str
    ai_configured: bool


class AnalyzePhase1Response(BaseModel):
    """Honest Phase 1 response before AI extraction is enabled in Phase 2."""

    status: str
    phase: str
    engine_status: str
    ai_extraction_enabled: bool
    ai_provider: str
    character_count: int
    word_count: int
    message: str
