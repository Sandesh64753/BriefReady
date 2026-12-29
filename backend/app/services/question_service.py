"""Clarification question generator grounded in unresolved requirements and missing info."""

from app.schemas.analysis import AnalyzeResponse
from app.schemas.phase3 import ClarificationQuestion
from app.schemas.requirement import Requirement

_MISSING_QUESTION_TEMPLATES: dict[str, str] = {
    "budget": "What is the maximum project budget or target budget range?",
    "deadline": "What is the exact target deadline for launching the project?",
    "payment_gateway": "Should customers pay online (e.g., Stripe/PayPal) or pay in person / at the shop?",
    "fulfillment_method": "Will customers collect orders in-store, or should local delivery/shipping be supported?",
    "content_availability": "Do you already have product photographs, copy, and branding assets ready?",
    "deliverables": "Which specific final deliverables do you expect at handover (e.g., live site, source code, design files)?",
    "acceptance_criteria": "What acceptance criteria or sign-off checks will you use to approve the final work?",
    "hosting_domain": "Do you already own a domain and hosting provider, or should setup be included?",
    "authentication": "Do users or admins need login accounts and role-based permissions?",
    "portfolio_projects": "How many projects or case studies will be showcased, and is the bio content ready?",
}


def _question_for_requirement(req: Requirement) -> tuple[str, str]:
    desc = req.description.strip().rstrip(".")
    if req.has_contradiction:
        return (
            f"Please clarify the conflicting statements regarding: {desc}. Which behaviour should be implemented?",
            "HIGH",
        )
    if req.category in {"budget", "deadline", "timeline"}:
        return (
            f"Could you provide exact figures or dates for '{desc}'?",
            "HIGH",
        )
    if req.category in {"design"}:
        return (
            f"Regarding '{desc}', do you have design references, layout preferences, or brand guidelines?",
            "LOW",
        )
    return (
        f"Could you clarify the exact scope and expected behaviour for: {desc}?",
        "MEDIUM",
    )


def generate_clarification_questions(
    analysis: AnalyzeResponse,
    existing_questions: list[ClarificationQuestion] | None = None,
) -> list[ClarificationQuestion]:
    """Generate prioritized questions from unclear requirements and missing info, preserving manual edits."""
    preserved = [q for q in (existing_questions or []) if q.manually_edited]
    preserved_req_ids = {q.related_requirement_id for q in preserved if q.related_requirement_id}
    preserved_miss_ids = {q.related_missing_id for q in preserved if q.related_missing_id}

    generated: list[ClarificationQuestion] = list(preserved)
    seen_texts = {q.question_text.lower() for q in preserved}
    counter = len(generated) + 1

    # 1. Questions for unclear / contradictory requirements
    for req in analysis.requirements:
        if req.status != "unclear" or req.id in preserved_req_ids:
            continue
        q_text, priority = _question_for_requirement(req)
        if q_text.lower() in seen_texts:
            continue
        seen_texts.add(q_text.lower())
        generated.append(
            ClarificationQuestion(
                id=f"Q-{counter:03d}",
                question_text=q_text,
                related_requirement_id=req.id,
                priority=priority,
                reason=req.clarification_reason
                or req.review_reason
                or "Requirement needs clarification.",
                status="pending",
            )
        )
        counter += 1

    # 2. Questions for missing information
    for miss in analysis.missing_information:
        if miss.id in preserved_miss_ids or miss.status == "RESOLVED":
            continue
        q_text = _MISSING_QUESTION_TEMPLATES.get(
            miss.field_name,
            f"Could you provide details on: {miss.description}?",
        )
        if q_text.lower() in seen_texts:
            continue
        seen_texts.add(q_text.lower())
        generated.append(
            ClarificationQuestion(
                id=f"Q-{counter:03d}",
                question_text=q_text,
                related_missing_id=miss.id,
                priority=miss.priority,
                reason=miss.reason,
                status="pending",
            )
        )
        counter += 1

    priority_rank = {"HIGH": 0, "MEDIUM": 1, "LOW": 2}
    generated.sort(key=lambda q: (priority_rank.get(q.priority, 9), q.id))
    return generated
