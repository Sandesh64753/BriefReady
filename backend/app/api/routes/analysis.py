"""Analysis API endpoints."""

from typing import Annotated

from fastapi import APIRouter, Depends, Request

from app.core.config import Settings, get_settings
from app.core.security import enforce_rate_limit
from app.schemas.analysis import AnalyzeResponse
from app.schemas.request import AnalyzeRequest
from app.services.analysis_service import analyze_client_message
from app.services.llm.base import LLMProvider
from app.services.llm.llm_factory import get_llm_provider

router = APIRouter(prefix="/api/v1", tags=["analysis"])


def get_configured_llm_provider(
    settings: Annotated[Settings, Depends(get_settings)],
) -> LLMProvider | None:
    """Optional dependency hook for tests; returns None in production so body validation runs first."""
    return None


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_request(
    request: Request,
    payload: AnalyzeRequest,
    settings: Annotated[Settings, Depends(get_settings)],
    provider_override: Annotated[LLMProvider | None, Depends(get_configured_llm_provider)],
) -> AnalyzeResponse:
    """Extract, verify, and classify requirements from an unstructured client message."""
    enforce_rate_limit(request, settings.rate_limit_per_minute)
    provider = provider_override or get_llm_provider(settings)
    return await analyze_client_message(payload.client_message, provider)
