"""Explicit human brief approval service."""

from datetime import UTC, datetime

from app.schemas.phase3 import ApprovalRecord, ApproveBriefRequest, ApproveBriefResponse


def approve_project_brief(payload: ApproveBriefRequest) -> ApproveBriefResponse:
    """Record explicit human approval while preserving any outstanding warnings."""
    warnings: list[str] = []
    warnings.extend(payload.readiness.blocking_decisions)
    warnings.extend(payload.readiness.non_blocking_decisions)

    for req in payload.requirements:
        if req.needs_review:
            warnings.append(f"{req.id} requires review: {req.review_reason or req.description}")

    approval = ApprovalRecord(
        status="approved",
        reviewed_by=payload.reviewer_label.strip() or "Session Reviewer",
        approved_at=datetime.now(UTC).isoformat(),
        outstanding_warnings=list(dict.fromkeys(warnings)),
        notes=payload.notes,
    )

    return ApproveBriefResponse(
        approved=True,
        approval=approval,
        brief=payload.brief,
    )
