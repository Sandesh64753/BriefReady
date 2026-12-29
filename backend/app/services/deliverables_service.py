"""Deliverables checklist generator traceable to validated requirements."""

from app.schemas.analysis import AnalyzeResponse
from app.schemas.phase3 import DeliverableItem


def generate_deliverables(
    analysis: AnalyzeResponse,
    existing_deliverables: list[DeliverableItem] | None = None,
) -> list[DeliverableItem]:
    """Generate deliverables from confirmed/unclear requirements without inventing scope."""
    preserved = [d for d in (existing_deliverables or []) if d.manually_edited]
    preserved_req_ids = {
        req_id for d in preserved for req_id in d.supporting_requirement_ids
    }

    deliverables: list[DeliverableItem] = list(preserved)
    counter = len(deliverables) + 1

    for req in analysis.requirements:
        if req.id in preserved_req_ids:
            continue
        if req.category in {"budget", "deadline", "timeline"}:
            continue

        status = "CONFIRMED" if req.status == "confirmed" else "PENDING_CONFIRMATION"
        description = (
            f"Traceable to confirmed client requirement ({req.id})."
            if status == "CONFIRMED"
            else f"Pending client clarification ({req.id}): {req.clarification_reason or 'needs details'}."
        )
        deliverables.append(
            DeliverableItem(
                id=f"DEL-{counter:03d}",
                name=req.description,
                description=description,
                supporting_requirement_ids=[req.id],
                status=status,
                evidence_reference=req.evidence,
            )
        )
        counter += 1

    return deliverables
