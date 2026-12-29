"""Phase 2 requirement extraction and deterministic validation service."""

import time

from app.processing.classifier import classify_requirement
from app.processing.contradiction_detector import detect_contradictions
from app.processing.evidence_matcher import verify_evidence
from app.processing.missing_checker import detect_missing_information
from app.processing.negation_detector import detect_negation
from app.schemas.analysis import (
    AnalysisSummary,
    AnalyzeResponse,
    ProcessingMetadata,
)
from app.schemas.requirement import Requirement
from app.services.llm.base import LLMProvider


async def analyze_client_message(
    client_message: str,
    provider: LLMProvider,
    context_summary: str | None = None,
) -> AnalyzeResponse:
    """Run the full Phase 2 extraction, evidence matching, and classification pipeline."""
    started = time.perf_counter()

    # 1. LLM interprets (never trusted directly)
    if context_summary:
        extraction = await provider.extract_requirements(
            client_message, context_summary=context_summary
        )
    else:
        extraction = await provider.extract_requirements(client_message)

    # 2. Deterministic Python evidence verification & negation detection
    preprocessed: list[dict] = []
    for raw_req in extraction.requirements:
        ev_result = verify_evidence(raw_req.evidence, client_message)
        is_negated, neg_reason = detect_negation(
            evidence=raw_req.evidence,
            matched_text=ev_result.matched_text,
            original_message=client_message,
            llm_is_negated=raw_req.is_negated,
        )
        preprocessed.append(
            {
                "id": raw_req.id,
                "raw": raw_req,
                "description": raw_req.description,
                "evidence": ev_result.matched_text or raw_req.evidence,
                "evidence_result": ev_result,
                "is_negated": is_negated,
                "neg_reason": neg_reason,
            }
        )

    # 3. Deterministic contradiction detection across all extracted items & source text
    contradictions = detect_contradictions(preprocessed, client_message)

    # 4. Conservative deterministic classification
    requirements: list[Requirement] = []
    excluded_requirements: list[Requirement] = []

    for item in preprocessed:
        raw_req = item["raw"]
        classified = classify_requirement(
            raw_req=raw_req,
            evidence_result=item["evidence_result"],
            is_negated=item["is_negated"],
            negation_reason=item["neg_reason"],
            contradiction_reason=contradictions.get(raw_req.id),
        )
        if classified.is_excluded and not classified.has_contradiction:
            excluded_requirements.append(classified)
        else:
            requirements.append(classified)

    # 5. Deterministic missing information check
    missing_info = detect_missing_information(
        original_message=client_message,
        project=extraction.project,
        requirements=requirements,
        excluded_requirements=excluded_requirements,
    )

    confirmed_count = sum(1 for r in requirements if r.status == "confirmed")
    unclear_count = sum(1 for r in requirements if r.status == "unclear")
    requires_review_count = sum(
        1 for r in [*requirements, *excluded_requirements] if r.needs_review
    )
    elapsed_ms = max(1, int((time.perf_counter() - started) * 1000))

    # 6. Pydantic enforces final output contract
    return AnalyzeResponse(
        success=True,
        project=extraction.project,
        requirements=requirements,
        excluded_requirements=excluded_requirements,
        missing_information=missing_info,
        summary=AnalysisSummary(
            confirmed_count=confirmed_count,
            unclear_count=unclear_count,
            missing_count=len(missing_info),
            excluded_count=len(excluded_requirements),
            requires_review_count=requires_review_count,
        ),
        processing_status="completed",
        metadata=ProcessingMetadata(
            provider=provider.provider_name,
            model=provider.model_name,
            processing_time_ms=elapsed_ms,
        ),
    )
