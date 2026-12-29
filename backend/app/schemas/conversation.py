"""Schemas for persistent project conversations and AI context recovery."""

from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.analysis import AnalyzeResponse
from app.schemas.phase3 import (
    ApprovalRecord,
    ClarificationQuestion,
    DeliverableItem,
    ProjectBrief,
    ReadinessResult,
    RequirementChange,
)

MessageType = Literal[
    "CLIENT_REQUIREMENT",
    "CLARIFICATION_QUESTION",
    "CLIENT_REPLY",
    "AI_ANALYSIS",
    "BRIEF_UPDATE",
    "SYSTEM_EVENT",
]

MessageRelationship = Literal[
    "new_requirement",
    "answer_to_question",
    "clarification",
    "requirement_change",
    "contradiction",
    "removal",
    "general_discussion",
    "unrelated",
]


class ConversationMessage(BaseModel):
    """Single message stored in a persistent project conversation."""

    id: str
    conversation_id: str
    role: Literal["user", "assistant"]
    content: str
    timestamp: str
    message_type: MessageType
    analysis_version: int | None = None


class ConversationContextPayload(BaseModel):
    """Stateless project context reconstructed by the frontend from localStorage."""

    conversation_id: str = Field(..., min_length=1)
    project_title: str = "Untitled Project"
    original_requirements: str = Field(..., min_length=1)
    previous_messages: list[ConversationMessage] = Field(default_factory=list)
    previous_analysis: AnalyzeResponse
    questions: list[ClarificationQuestion] = Field(default_factory=list)
    deliverables: list[DeliverableItem] = Field(default_factory=list)
    brief: ProjectBrief | None = None
    readiness: ReadinessResult | None = None
    human_review: ApprovalRecord | None = None
    new_message: str = Field(..., min_length=1, max_length=15000)


class ConversationContextSummaryResponse(BaseModel):
    """Validated summary of reconstructed context."""

    conversation_id: str
    confirmed_count: int
    unclear_count: int
    missing_count: int
    open_questions_count: int
    message_count: int
    context_prompt_preview: str


class ConversationMessageResponse(BaseModel):
    """Response from processing a follow-up message with full project context."""

    conversation_id: str
    message_relationship: MessageRelationship
    relationship_explanation: str
    reply_analysis: AnalyzeResponse
    updated_analysis: AnalyzeResponse
    changes: list[RequirementChange] = Field(default_factory=list)
    questions: list[ClarificationQuestion] = Field(default_factory=list)
    deliverables: list[DeliverableItem] = Field(default_factory=list)
    brief: ProjectBrief
    readiness: ReadinessResult
    assistant_summary: str
    timeline_event: str
