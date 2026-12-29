"""Analysis service layer."""

from app.core.config import Settings
from app.schemas.request import AnalyzeRequest
from app.schemas.response import AnalyzePhase1Response


def process_phase1_request(payload: AnalyzeRequest, settings: Settings) -> AnalyzePhase1Response:
    """Validate and acknowledge a client message during Phase 1 without fake AI output."""
    text = payload.client_message
    return AnalyzePhase1Response(
        status="accepted",
        phase="phase_1_foundation",
        engine_status="pending_phase_2",
        ai_extraction_enabled=False,
        ai_provider=settings.llm_provider,
        character_count=len(text),
        word_count=len(text.split()),
        message=(
            "Client message validated by FastAPI & Pydantic. "
            "AI requirement extraction and Python evidence verification "
            "will be enabled in Phase 2."
        ),
    )
