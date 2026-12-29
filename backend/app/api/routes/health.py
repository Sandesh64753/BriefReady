"""Root and health check endpoints."""

from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.config import Settings, get_settings
from app.schemas.response import HealthResponse, RootResponse

router = APIRouter(tags=["health"])


@router.get("/", response_model=RootResponse)
def api_root(settings: Annotated[Settings, Depends(get_settings)]) -> RootResponse:
    """Return basic API information."""
    return RootResponse(
        app_name=settings.app_name,
        version=settings.app_version,
        phase="phase_3_complete_workflow",
        docs_url="/docs",
        health_url="/health",
    )


@router.get("/health", response_model=HealthResponse)
@router.get("/api/v1/health", response_model=HealthResponse, include_in_schema=False)
def health_check(settings: Annotated[Settings, Depends(get_settings)]) -> HealthResponse:
    """Return service health and safe AI provider metadata."""
    return HealthResponse(
        status="ok",
        app_name=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        phase="phase_3_complete_workflow",
        ai_provider=settings.llm_provider,
        ai_configured=settings.ai_configured,
    )
