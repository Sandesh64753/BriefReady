"""Deterministic Ready-to-Quote policy evaluator."""

from app.schemas.analysis import AnalyzeResponse
from app.schemas.phase3 import ClarificationQuestion, DeliverableItem, ReadinessResult


def evaluate_readiness(
    analysis: AnalyzeResponse,
    deliverables: list[DeliverableItem] | None = None,
    questions: list[ClarificationQuestion] | None = None,
) -> ReadinessResult:
    """Deterministically evaluate whether the brief is ready to quote."""
    blocking: list[str] = []
    non_blocking: list[str] = []
    actions: list[str] = []

    has_contradiction = any(r.has_contradiction for r in analysis.requirements)
    needs_review_items = [r for r in analysis.requirements if r.needs_review]

    # 1. Contradictions are always blocking
    for req in analysis.requirements:
        if req.has_contradiction:
            blocking.append(f"Unresolved contradiction on {req.id}: {req.description}")

    # 2. Unclear high-impact requirements block quotation
    for req in analysis.requirements:
        if req.status == "unclear" and not req.has_contradiction:
            if req.category in {
                "budget",
                "deadline",
                "timeline",
                "functional",
                "feature",
                "integration",
                "objective",
            }:
                blocking.append(f"Unclear {req.category} ({req.id}): {req.description}")
            else:
                non_blocking.append(f"Secondary clarification ({req.id}): {req.description}")

    # 3. Missing information evaluated by blocking_for_quote policy
    for miss in analysis.missing_information:
        if miss.status == "RESOLVED":
            continue
        if miss.blocking_for_quote:
            blocking.append(f"Missing {miss.field_name}: {miss.description}")
        else:
            non_blocking.append(f"Optional/non-blocking {miss.field_name}: {miss.description}")

    # 4. Require at least one confirmed requirement
    if not any(r.status == "confirmed" for r in analysis.requirements):
        blocking.append("No confirmed client requirements have been verified yet.")

    # 5. Unanswered HIGH priority questions
    for q in questions or []:
        if q.status == "pending" and q.priority == "HIGH":
            actions.append(f"Ask client [{q.id}]: {q.question_text}")

    if blocking:
        if not actions:
            actions.append("Send prioritized clarification questions to the client before quoting.")
        return ReadinessResult(
            status="NOT_READY_TO_QUOTE",
            blocking_decisions=blocking,
            non_blocking_decisions=non_blocking,
            explanation=(
                f"{len(blocking)} blocking decision(s) must be resolved before an accurate quotation can be prepared."
            ),
            recommended_actions=actions,
        )

    if has_contradiction or needs_review_items:
        return ReadinessResult(
            status="NEEDS_HUMAN_REVIEW",
            blocking_decisions=[],
            non_blocking_decisions=non_blocking,
            explanation="No blocking scope gaps remain, but flagged items require explicit human review.",
            recommended_actions=["Review flagged items and approve the project brief."],
        )

    return ReadinessResult(
        status="READY_TO_QUOTE",
        blocking_decisions=[],
        non_blocking_decisions=non_blocking,
        explanation="All essential scope, budget, and timeline decisions are verified.",
        recommended_actions=["Review and approve the final brief before preparing your quotation."],
    )
