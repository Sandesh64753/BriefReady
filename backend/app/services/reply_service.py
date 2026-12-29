"""Client reply processing service maintaining strict source provenance."""

from app.processing.comparison_service import compare_analyses
from app.processing.contradiction_detector import _topic_tokens
from app.processing.missing_checker import detect_missing_information
from app.processing.readiness_checker import evaluate_readiness
from app.schemas.analysis import AnalysisSummary, AnalyzeResponse
from app.schemas.phase3 import (
    ClarificationQuestion,
    DeliverableItem,
    ProjectBrief,
    ReplyAnalyzeResponse,
)
from app.schemas.project import ProjectInfo
from app.schemas.requirement import Requirement
from app.services.analysis_service import analyze_client_message
from app.services.brief_service import generate_project_brief
from app.services.deliverables_service import generate_deliverables
from app.services.llm.base import LLMProvider
from app.services.question_service import generate_clarification_questions


def _merge_project_info(prev: ProjectInfo, reply: ProjectInfo) -> ProjectInfo:
    return ProjectInfo(
        project_type=prev.project_type or reply.project_type,
        project_objective=prev.project_objective or reply.project_objective,
        business_domain=prev.business_domain or reply.business_domain,
        summary=prev.summary or reply.summary,
        budget_mentioned=reply.budget_mentioned or prev.budget_mentioned,
        deadline_mentioned=reply.deadline_mentioned or prev.deadline_mentioned,
        timeline_mentioned=reply.timeline_mentioned or prev.timeline_mentioned,
        deliverables_mentioned=list(
            dict.fromkeys([*prev.deliverables_mentioned, *reply.deliverables_mentioned])
        ),
        constraints=list(dict.fromkeys([*prev.constraints, *reply.constraints])),
        exclusions=list(dict.fromkeys([*prev.exclusions, *reply.exclusions])),
    )


def _find_matching_requirement(
    candidate: Requirement,
    existing: list[Requirement],
) -> int | None:
    cand_tokens = _topic_tokens(f"{candidate.description} {candidate.evidence or ''}")
    for idx, item in enumerate(existing):
        if candidate.category == item.category and candidate.category in {
            "budget",
            "deadline",
            "timeline",
        }:
            return idx
        item_tokens = _topic_tokens(f"{item.description} {item.evidence or ''}")
        if cand_tokens and item_tokens and len(cand_tokens & item_tokens) >= 2:
            return idx
    return None


async def process_client_reply(
    original_message: str,
    previous_analysis: AnalyzeResponse,
    client_reply: str,
    provider: LLMProvider,
    existing_questions: list[ClarificationQuestion] | None = None,
    existing_deliverables: list[DeliverableItem] | None = None,
    existing_brief: ProjectBrief | None = None,
    context_summary: str | None = None,
) -> ReplyAnalyzeResponse:
    """Independently analyze a client reply, merge with provenance, and recalculate Phase 3 artifacts."""
    # 1. Analyze reply independently against reply text (never concatenated blindly)
    raw_reply_analysis = await analyze_client_message(
        client_reply, provider, context_summary=context_summary
    )
    reply_reqs = [
        r.model_copy(update={"source": "CLIENT_REPLY"}) for r in raw_reply_analysis.requirements
    ]
    reply_excluded = [
        r.model_copy(update={"source": "CLIENT_REPLY"})
        for r in raw_reply_analysis.excluded_requirements
    ]
    reply_analysis = raw_reply_analysis.model_copy(
        update={"requirements": reply_reqs, "excluded_requirements": reply_excluded}
    )

    # 2. Merge requirements while preserving original provenance and flagging conflicts
    merged_reqs = [r.model_copy() for r in previous_analysis.requirements]
    merged_excluded = [r.model_copy() for r in previous_analysis.excluded_requirements]
    next_num = len(merged_reqs) + len(merged_excluded) + 1

    # Check reply positive requirements against previous excluded (and vice versa)
    for r_req in reply_reqs:
        # Conflict with earlier exclusion?
        ex_idx = _find_matching_requirement(r_req, merged_excluded)
        if ex_idx is not None:
            prev_ex = merged_excluded.pop(ex_idx)
            merged_reqs.append(
                r_req.model_copy(
                    update={
                        "id": prev_ex.id,
                        "status": "unclear",
                        "has_contradiction": True,
                        "needs_review": True,
                        "review_reason": (
                            f"Client reply ('{r_req.evidence}') conflicts with earlier exclusion ('{prev_ex.evidence}')."
                        ),
                        "clarification_reason": (
                            f"Conflicting statements: earlier '{prev_ex.evidence}' vs reply '{r_req.evidence}'."
                        ),
                    }
                )
            )
            continue

        match_idx = _find_matching_requirement(r_req, merged_reqs)
        if match_idx is not None:
            prev_req = merged_reqs[match_idx]
            if prev_req.status == "unclear" and r_req.status == "confirmed":
                merged_reqs[match_idx] = r_req.model_copy(
                    update={
                        "id": prev_req.id,
                        "source": "CLIENT_REPLY",
                        "review_reason": f"Clarified from original ('{prev_req.evidence}') by reply.",
                    }
                )
            elif r_req.status == "confirmed" and prev_req.description != r_req.description:
                merged_reqs[match_idx] = r_req.model_copy(
                    update={
                        "id": prev_req.id,
                        "source": "CLIENT_REPLY",
                        "review_reason": f"Updated from '{prev_req.description}' based on reply.",
                    }
                )
            # If reply is still unclear or identical, keep existing intact
        else:
            merged_reqs.append(
                r_req.model_copy(update={"id": f"REQ-{next_num:03d}", "source": "CLIENT_REPLY"})
            )
            next_num += 1

    # Check reply exclusions against previous positive requirements
    for r_ex in reply_excluded:
        pos_idx = _find_matching_requirement(r_ex, merged_reqs)
        if pos_idx is not None:
            prev_pos = merged_reqs[pos_idx]
            merged_reqs[pos_idx] = prev_pos.model_copy(
                update={
                    "status": "unclear",
                    "has_contradiction": True,
                    "needs_review": True,
                    "review_reason": (
                        f"Client reply exclusion ('{r_ex.evidence}') conflicts with earlier requirement ('{prev_pos.evidence}')."
                    ),
                    "clarification_reason": (
                        f"Conflicting statements: earlier '{prev_pos.evidence}' vs reply '{r_ex.evidence}'."
                    ),
                }
            )
        else:
            merged_excluded.append(
                r_ex.model_copy(update={"id": f"REQ-{next_num:03d}", "source": "CLIENT_REPLY"})
            )
            next_num += 1

    merged_project = _merge_project_info(previous_analysis.project, reply_analysis.project)
    combined_source_for_missing = f"{original_message}\n{client_reply}"
    updated_missing = detect_missing_information(
        original_message=combined_source_for_missing,
        project=merged_project,
        requirements=merged_reqs,
        excluded_requirements=merged_excluded,
    )

    confirmed_count = sum(1 for r in merged_reqs if r.status == "confirmed")
    unclear_count = sum(1 for r in merged_reqs if r.status == "unclear")
    requires_review_count = sum(1 for r in [*merged_reqs, *merged_excluded] if r.needs_review)

    updated_analysis = AnalyzeResponse(
        success=True,
        project=merged_project,
        requirements=merged_reqs,
        excluded_requirements=merged_excluded,
        missing_information=updated_missing,
        summary=AnalysisSummary(
            confirmed_count=confirmed_count,
            unclear_count=unclear_count,
            missing_count=len(updated_missing),
            excluded_count=len(merged_excluded),
            requires_review_count=requires_review_count,
        ),
        processing_status="completed",
        metadata=reply_analysis.metadata,
    )

    changes = compare_analyses(previous_analysis, reply_analysis, updated_analysis)
    questions = generate_clarification_questions(updated_analysis, existing_questions)
    deliverables = generate_deliverables(updated_analysis, existing_deliverables)
    brief = generate_project_brief(updated_analysis, deliverables, existing_brief)
    readiness = evaluate_readiness(updated_analysis, deliverables, questions)

    return ReplyAnalyzeResponse(
        reply_analysis=reply_analysis,
        updated_analysis=updated_analysis,
        changes=changes,
        questions=questions,
        deliverables=deliverables,
        brief=brief,
        readiness=readiness,
    )
