"""Stateless conversation-aware API endpoints for persistent browser sessions."""

from typing import Annotated

from fastapi import APIRouter, Depends, Request

from app.api.routes.analysis import get_configured_llm_provider
from app.core.config import Settings, get_settings
from app.core.security import enforce_rate_limit
from app.processing.comparison_service import compare_analyses
from app.schemas.conversation import (
    ConversationContextPayload,
    ConversationContextSummaryResponse,
    ConversationMessageResponse,
)
from app.schemas.phase3 import (
    BriefResponse,
    CompareRequest,
    CompareResponse,
    GenerateFromAnalysisRequest,
)
from app.services.brief_service import generate_project_brief
from app.services.conversation_service import process_conversation_message, summarize_context
from app.services.deliverables_service import generate_deliverables
from app.services.llm.base import LLMProvider
from app.services.llm.llm_factory import get_llm_provider

router = APIRouter(prefix="/api/v1/conversations", tags=["conversations"])


@router.post("/context", response_model=ConversationContextSummaryResponse)
def inspect_conversation_context(
    payload: ConversationContextPayload,
) -> ConversationContextSummaryResponse:
    """Validate and summarize reconstructed conversation context."""
    return summarize_context(payload)


@router.post("/message", response_model=ConversationMessageResponse)
@router.post("/analyze-reply", response_model=ConversationMessageResponse, include_in_schema=False)
async def process_message_with_context(
    request: Request,
    payload: ConversationContextPayload,
    settings: Annotated[Settings, Depends(get_settings)],
    provider_override: Annotated[LLMProvider | None, Depends(get_configured_llm_provider)],
) -> ConversationMessageResponse:
    """Process a new message in an existing conversation using full reconstructed context."""
    enforce_rate_limit(request, settings.rate_limit_per_minute)
    provider = provider_override or get_llm_provider(settings)
    return await process_conversation_message(payload, provider)


@router.post("/update-brief", response_model=BriefResponse)
def update_conversation_brief(payload: GenerateFromAnalysisRequest) -> BriefResponse:
    """Update project brief from conversation state while preserving manual edits."""
    deliverables = payload.existing_deliverables or generate_deliverables(payload.analysis)
    brief = generate_project_brief(payload.analysis, deliverables, payload.existing_brief)
    return BriefResponse(brief=brief)


@router.post("/compare", response_model=CompareResponse)
def compare_conversation_versions(payload: CompareRequest) -> CompareResponse:
    """Compare two analysis versions within a conversation."""
    changes = compare_analyses(
        payload.previous_analysis,
        payload.reply_analysis,
        payload.updated_analysis,
    )
    return CompareResponse(changes=changes)
