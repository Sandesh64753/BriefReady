"""Phase 3 workflow API endpoints (questions, deliverables, brief, readiness, reply, compare, approve)."""

from typing import Annotated

from fastapi import APIRouter, Depends, Request

from app.api.routes.analysis import get_configured_llm_provider
from app.core.config import Settings, get_settings
from app.core.security import enforce_rate_limit
from app.processing.comparison_service import compare_analyses
from app.processing.readiness_checker import evaluate_readiness
from app.schemas.phase3 import (
    ApproveBriefRequest,
    ApproveBriefResponse,
    BriefResponse,
    CompareRequest,
    CompareResponse,
    DeliverablesResponse,
    GenerateFromAnalysisRequest,
    QuestionsResponse,
    ReadinessResult,
    ReadyCheckRequest,
    ReplyAnalyzeRequest,
    ReplyAnalyzeResponse,
)
from app.services.approval_service import approve_project_brief
from app.services.brief_service import generate_project_brief
from app.services.deliverables_service import generate_deliverables
from app.services.llm.base import LLMProvider
from app.services.llm.llm_factory import get_llm_provider
from app.services.question_service import generate_clarification_questions
from app.services.reply_service import process_client_reply

router = APIRouter(prefix="/api/v1", tags=["workflow"])


@router.post("/questions/generate", response_model=QuestionsResponse)
def generate_questions_endpoint(payload: GenerateFromAnalysisRequest) -> QuestionsResponse:
    """Generate prioritized clarification questions from validated analysis."""
    questions = generate_clarification_questions(payload.analysis, payload.existing_questions)
    return QuestionsResponse(questions=questions)


@router.post("/deliverables/generate", response_model=DeliverablesResponse)
def generate_deliverables_endpoint(payload: GenerateFromAnalysisRequest) -> DeliverablesResponse:
    """Generate traceable deliverables checklist from validated analysis."""
    deliverables = generate_deliverables(payload.analysis, payload.existing_deliverables)
    return DeliverablesResponse(deliverables=deliverables)


@router.post("/brief/generate", response_model=BriefResponse)
def generate_brief_endpoint(payload: GenerateFromAnalysisRequest) -> BriefResponse:
    """Generate structured project brief using Python templates."""
    deliverables = payload.existing_deliverables or generate_deliverables(payload.analysis)
    brief = generate_project_brief(payload.analysis, deliverables, payload.existing_brief)
    return BriefResponse(brief=brief)


@router.post("/ready-check", response_model=ReadinessResult)
def ready_check_endpoint(payload: ReadyCheckRequest) -> ReadinessResult:
    """Deterministically evaluate whether the project is ready to quote."""
    return evaluate_readiness(payload.analysis, payload.deliverables, payload.questions)


@router.post("/reply/analyze", response_model=ReplyAnalyzeResponse)
async def analyze_reply_endpoint(
    request: Request,
    payload: ReplyAnalyzeRequest,
    settings: Annotated[Settings, Depends(get_settings)],
    provider_override: Annotated[LLMProvider | None, Depends(get_configured_llm_provider)],
) -> ReplyAnalyzeResponse:
    """Analyze a new client reply independently, compare changes, and update Phase 3 artifacts."""
    enforce_rate_limit(request, settings.rate_limit_per_minute)
    provider = provider_override or get_llm_provider(settings)
    return await process_client_reply(
        original_message=payload.original_message,
        previous_analysis=payload.previous_analysis,
        client_reply=payload.client_reply,
        provider=provider,
        existing_questions=payload.existing_questions,
        existing_deliverables=payload.existing_deliverables,
        existing_brief=payload.existing_brief,
    )


@router.post("/analysis/compare", response_model=CompareResponse)
def compare_analysis_endpoint(payload: CompareRequest) -> CompareResponse:
    """Compare previous and updated analysis states."""
    changes = compare_analyses(
        payload.previous_analysis,
        payload.reply_analysis,
        payload.updated_analysis,
    )
    return CompareResponse(changes=changes)


@router.post("/brief/approve", response_model=ApproveBriefResponse)
def approve_brief_endpoint(payload: ApproveBriefRequest) -> ApproveBriefResponse:
    """Record explicit human approval for the final brief while preserving warnings."""
    return approve_project_brief(payload)
