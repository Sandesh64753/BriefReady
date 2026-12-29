"""Requirement and missing-information change comparison service."""

from app.schemas.analysis import AnalyzeResponse
from app.schemas.phase3 import RequirementChange


def compare_analyses(
    previous_analysis: AnalyzeResponse,
    reply_analysis: AnalyzeResponse,
    updated_analysis: AnalyzeResponse,
) -> list[RequirementChange]:
    """Identify NEWLY_CONFIRMED, NEWLY_ADDED, UPDATED, STILL_UNCLEAR, RESOLVED, CONFLICTED, UNCHANGED."""
    changes: list[RequirementChange] = []
    prev_by_id = {r.id: r for r in previous_analysis.requirements}

    for req in updated_analysis.requirements:
        prev = prev_by_id.get(req.id)
        if req.has_contradiction and (prev is None or not prev.has_contradiction):
            changes.append(
                RequirementChange(
                    change_type="CONFLICTED",
                    topic=req.category,
                    previous_value=prev.evidence or prev.description
                    if prev
                    else "Previously excluded",
                    new_value=req.evidence or req.description,
                    explanation=req.review_reason
                    or "Client reply conflicts with an earlier requirement.",
                    related_requirement_id=req.id,
                    requires_human_review=True,
                )
            )
        elif prev is None:
            changes.append(
                RequirementChange(
                    change_type="NEWLY_ADDED",
                    topic=req.category,
                    previous_value=None,
                    new_value=req.description,
                    explanation=f'New requirement extracted from client reply (evidence: "{req.evidence or ""}").',
                    related_requirement_id=req.id,
                    requires_human_review=req.needs_review,
                )
            )
        elif prev.status == "unclear" and req.status == "confirmed":
            changes.append(
                RequirementChange(
                    change_type="NEWLY_CONFIRMED",
                    topic=req.category,
                    previous_value=prev.evidence or prev.description,
                    new_value=req.evidence or req.description,
                    explanation="Previously unclear requirement was clarified and confirmed by client reply.",
                    related_requirement_id=req.id,
                    requires_human_review=req.needs_review,
                )
            )
        elif prev.description != req.description or prev.evidence != req.evidence:
            changes.append(
                RequirementChange(
                    change_type="UPDATED",
                    topic=req.category,
                    previous_value=prev.description,
                    new_value=req.description,
                    explanation="Requirement details updated based on client reply.",
                    related_requirement_id=req.id,
                    requires_human_review=req.needs_review,
                )
            )
        elif req.status == "unclear":
            changes.append(
                RequirementChange(
                    change_type="STILL_UNCLEAR",
                    topic=req.category,
                    previous_value=req.description,
                    new_value=req.description,
                    explanation=req.clarification_reason
                    or "Requirement remains unclear after client reply.",
                    related_requirement_id=req.id,
                    requires_human_review=True,
                )
            )
        else:
            changes.append(
                RequirementChange(
                    change_type="UNCHANGED",
                    topic=req.category,
                    previous_value=req.description,
                    new_value=req.description,
                    explanation="Requirement remains confirmed and unchanged.",
                    related_requirement_id=req.id,
                    requires_human_review=False,
                )
            )

    # Track resolved missing information items
    prev_missing = {m.field_name: m for m in previous_analysis.missing_information}
    curr_missing_fields = {
        m.field_name for m in updated_analysis.missing_information if m.status != "RESOLVED"
    }
    for field_name, miss in prev_missing.items():
        if field_name not in curr_missing_fields:
            changes.append(
                RequirementChange(
                    change_type="RESOLVED",
                    topic=field_name,
                    previous_value=miss.description,
                    new_value="Provided in client reply",
                    explanation=f"Information gap '{field_name}' was resolved by the client reply.",
                    requires_human_review=False,
                )
            )

    return changes
