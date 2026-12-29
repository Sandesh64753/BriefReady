"""Conservative deterministic requirement classification engine."""

import re

from app.schemas.evidence import EvidenceVerification
from app.schemas.requirement import ExtractedRequirement, Requirement

VAGUE_INDICATORS = [
    r"\bsoon\b",
    r"\basap\b",
    r"\bmodern\b",
    r"\bnice\b",
    r"\bgood\b",
    r"\bfast\b",
    r"\blimited\b",
    r"\bnot\s+very\s+big\b",
    r"\bsmall\s+budget\b",
    r"\bnot\s+sure\b",
    r"\bmaybe\b",
    r"\bpossibly\b",
    r"\bflexible\b",
    r"\btbd\b",
    r"\bsimple\b",
]


def _find_vagueness(text: str) -> str | None:
    for pattern in VAGUE_INDICATORS:
        match = re.search(pattern, text, flags=re.IGNORECASE)
        if match:
            return match.group(0)
    return None


def classify_requirement(
    raw_req: ExtractedRequirement,
    evidence_result: EvidenceVerification,
    is_negated: bool,
    negation_reason: str | None,
    contradiction_reason: str | None,
) -> Requirement:
    """Classify a requirement conservatively after Python evidence & negation checks."""
    is_excluded = is_negated or raw_req.initial_status == "excluded"

    # Contradictions always force UNCLEAR + review
    if contradiction_reason:
        return Requirement(
            id=raw_req.id,
            description=raw_req.description,
            category=raw_req.category,
            status="unclear",
            evidence=evidence_result.matched_text or raw_req.evidence,
            evidence_status=evidence_result.status,
            evidence_details=evidence_result,
            is_negated=is_negated,
            is_excluded=is_excluded,
            has_contradiction=True,
            needs_review=True,
            review_reason=contradiction_reason,
            clarification_reason=contradiction_reason,
        )

    # Unsupported or partial evidence can NEVER be marked confirmed
    if evidence_result.status != "verified":
        return Requirement(
            id=raw_req.id,
            description=raw_req.description,
            category=raw_req.category,
            status="unclear",
            evidence=evidence_result.matched_text or raw_req.evidence,
            evidence_status=evidence_result.status,
            evidence_details=evidence_result,
            is_negated=is_negated,
            is_excluded=is_excluded,
            has_contradiction=False,
            needs_review=True,
            review_reason=evidence_result.reason,
            clarification_reason=raw_req.ambiguity_reason or evidence_result.reason,
        )

    # Excluded / negated requirements with verified evidence are preserved separately
    if is_excluded:
        return Requirement(
            id=raw_req.id,
            description=raw_req.description,
            category=raw_req.category,
            status="confirmed",
            evidence=evidence_result.matched_text or raw_req.evidence,
            evidence_status=evidence_result.status,
            evidence_details=evidence_result,
            is_negated=True,
            is_excluded=True,
            has_contradiction=False,
            needs_review=raw_req.needs_review,
            review_reason=negation_reason,
            clarification_reason=None,
        )

    # Check for vague wording or LLM-flagged ambiguity
    vague_term = _find_vagueness(evidence_result.matched_text or raw_req.description)
    if raw_req.initial_status == "unclear" or raw_req.ambiguity_reason or vague_term:
        clarification = raw_req.ambiguity_reason or (
            f"Term '{vague_term}' is subjective or imprecise and requires clarification."
            if vague_term
            else "Requirement requires further clarification."
        )
        return Requirement(
            id=raw_req.id,
            description=raw_req.description,
            category=raw_req.category,
            status="unclear",
            evidence=evidence_result.matched_text or raw_req.evidence,
            evidence_status=evidence_result.status,
            evidence_details=evidence_result,
            is_negated=False,
            is_excluded=False,
            has_contradiction=False,
            needs_review=True,
            review_reason=clarification,
            clarification_reason=clarification,
        )

    # Confirmed only when verified, non-negated, non-contradictory, and unambiguous
    return Requirement(
        id=raw_req.id,
        description=raw_req.description,
        category=raw_req.category,
        status="confirmed",
        evidence=evidence_result.matched_text or raw_req.evidence,
        evidence_status=evidence_result.status,
        evidence_details=evidence_result,
        is_negated=False,
        is_excluded=False,
        has_contradiction=False,
        needs_review=raw_req.needs_review,
        review_reason="Flagged for review during extraction." if raw_req.needs_review else None,
        clarification_reason=None,
    )
