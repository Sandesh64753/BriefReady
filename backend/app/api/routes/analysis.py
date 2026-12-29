"""Analysis API endpoints."""

from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.config import Settings, get_settings
from app.schemas.request import AnalyzeRequest
from app.schemas.response import AnalyzePhase1Response
from app.services.analysis_service import process_phase1_request

router = APIRouter(prefix="/api/v1", tags=["analysis"])


@router.post("/analyze", response_model=AnalyzePhase1Response)
def analyze_request(
    payload: AnalyzeRequest,
    settings: Annotated[Settings, Depends(get_settings)],
) -> AnalyzePhase1Response:
    """Validate client message and return honest Phase 1 status."""
    return process_phase1_request(payload, settings)
