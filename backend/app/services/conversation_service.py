"""Stateless conversation context reconstruction and message processing service."""

from app.schemas.conversation import (
    ConversationContextPayload,
    ConversationContextSummaryResponse,
    ConversationMessageResponse,
    MessageRelationship,
)
from app.schemas.phase3 import RequirementChange
from app.services.llm.base import LLMProvider
from app.services.reply_service import process_client_reply


def build_context_summary(payload: ConversationContextPayload) -> str:
    """Reconstruct concise structured project context for LLM prompt grounding."""
    prev = payload.previous_analysis
    confirmed = [f"- {r.id}: {r.description}" for r in prev.requirements if r.status == "confirmed"]
    unclear = [f"- {r.id}: {r.description}" for r in prev.requirements if r.status == "unclear"]
    excluded = [f"- {r.id}: {r.description}" for r in prev.excluded_requirements]
    missing = [f"- {m.field_name}: {m.description}" for m in prev.missing_information]
    open_qs = [f"- {q.id}: {q.question_text}" for q in payload.questions if q.status == "pending"]
    recent_msgs = payload.previous_messages[-6:]
    msg_lines = [f"- [{m.role}] {m.content[:200]}" for m in recent_msgs]

    sections = [
        f"Project Title: {payload.project_title}",
        f"Project Type: {prev.project.project_type or 'Unknown'}",
        "Confirmed Requirements:\n" + ("\n".join(confirmed) if confirmed else "- None yet"),
        "Unclear Requirements:\n" + ("\n".join(unclear) if unclear else "- None"),
        "Explicit Exclusions:\n" + ("\n".join(excluded) if excluded else "- None"),
        "Missing Information:\n" + ("\n".join(missing) if missing else "- None"),
        "Open Clarification Questions:\n" + ("\n".join(open_qs) if open_qs else "- None"),
        "Recent Messages:\n" + ("\n".join(msg_lines) if msg_lines else "- None"),
    ]
    if payload.human_review and payload.human_review.status == "approved":
        sections.append(
            f"Human Review Status: APPROVED by {payload.human_review.reviewed_by or 'Reviewer'}"
        )
    return "\n\n".join(sections)


def summarize_context(payload: ConversationContextPayload) -> ConversationContextSummaryResponse:
    """Return validated counts and reconstructed context summary."""
    prev = payload.previous_analysis
    return ConversationContextSummaryResponse(
        conversation_id=payload.conversation_id,
        confirmed_count=prev.summary.confirmed_count,
        unclear_count=prev.summary.unclear_count,
        missing_count=prev.summary.missing_count,
        open_questions_count=sum(1 for q in payload.questions if q.status == "pending"),
        message_count=len(payload.previous_messages),
        context_prompt_preview=build_context_summary(payload),
    )


def _classify_message_relationship(
    changes: list[RequirementChange],
    reply_reqs_count: int,
    reply_excluded_count: int,
) -> tuple[MessageRelationship, str]:
    change_types = {c.change_type for c in changes}
    if "CONFLICTED" in change_types:
        return (
            "contradiction",
            "Incoming message contradicts an earlier requirement or exclusion and requires human review.",
        )
    if reply_excluded_count > 0 and reply_reqs_count == 0:
        return (
            "removal",
            "Incoming message explicitly excludes or removes functionality.",
        )
    if "NEWLY_CONFIRMED" in change_types:
        return (
            "clarification",
            "Incoming message clarifies previously unclear requirements with verified evidence.",
        )
    if "RESOLVED" in change_types:
        return (
            "answer_to_question",
            "Incoming message resolves previously missing project information.",
        )
    if "UPDATED" in change_types:
        return (
            "requirement_change",
            "Incoming message updates existing project requirements.",
        )
    if "NEWLY_ADDED" in change_types:
        return (
            "new_requirement",
            "Incoming message introduces new project requirements.",
        )
    if reply_reqs_count == 0 and reply_excluded_count == 0:
        return (
            "unrelated",
            "No new or modified project requirements detected in this message.",
        )
    return (
        "general_discussion",
        "Message processed within the existing project context without changing scope.",
    )


def _build_assistant_summary(
    relationship: MessageRelationship,
    changes: list[RequirementChange],
    readiness_status: str,
) -> str:
    meaningful = [c for c in changes if c.change_type != "UNCHANGED"]
    if not meaningful:
        return (
            "Processed your message against the saved project context. "
            f"No requirements changed. Current readiness: {readiness_status}."
        )
    highlights = "; ".join(f"{c.change_type}: {c.topic}" for c in meaningful[:4])
    return (
        f"Updated project analysis ({relationship.replace('_', ' ')}). "
        f"Changes: {highlights}. Readiness is now {readiness_status}."
    )


async def process_conversation_message(
    payload: ConversationContextPayload,
    provider: LLMProvider,
) -> ConversationMessageResponse:
    """Process a new message using reconstructed localStorage project context."""
    context_summary = build_context_summary(payload)
    reply_res = await process_client_reply(
        original_message=payload.original_requirements,
        previous_analysis=payload.previous_analysis,
        client_reply=payload.new_message,
        provider=provider,
        existing_questions=payload.questions,
        existing_deliverables=payload.deliverables,
        existing_brief=payload.brief,
        context_summary=context_summary,
    )

    relationship, rel_explanation = _classify_message_relationship(
        changes=reply_res.changes,
        reply_reqs_count=len(reply_res.reply_analysis.requirements),
        reply_excluded_count=len(reply_res.reply_analysis.excluded_requirements),
    )

    assistant_summary = _build_assistant_summary(
        relationship=relationship,
        changes=reply_res.changes,
        readiness_status=reply_res.readiness.status,
    )

    timeline_event = f"Client reply processed ({relationship.replace('_', ' ')})"

    return ConversationMessageResponse(
        conversation_id=payload.conversation_id,
        message_relationship=relationship,
        relationship_explanation=rel_explanation,
        reply_analysis=reply_res.reply_analysis,
        updated_analysis=reply_res.updated_analysis,
        changes=reply_res.changes,
        questions=reply_res.questions,
        deliverables=reply_res.deliverables,
        brief=reply_res.brief,
        readiness=reply_res.readiness,
        assistant_summary=assistant_summary,
        timeline_event=timeline_event,
    )
