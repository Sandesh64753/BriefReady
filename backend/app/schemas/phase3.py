"""Phase 3 schemas for questions, deliverables, brief, readiness, reply diff, and approval."""

from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.analysis import AnalyzeResponse, MissingInfoItem
from app.schemas.requirement import Requirement


class ClarificationQuestion(BaseModel):
    """Targeted clarification question grounded in unresolved project data."""

    id: str
    question_text: str
    related_requirement_id: str | None = None
    related_missing_id: str | None = None
    priority: Literal["HIGH", "MEDIUM", "LOW"]
    reason: str
    status: Literal["pending", "answered"] = "pending"
    manually_edited: bool = False


class DeliverableItem(BaseModel):
    """Deliverable checklist item traceable to confirmed or pending requirements."""

    id: str
    name: str
    description: str
    supporting_requirement_ids: list[str] = Field(default_factory=list)
    status: Literal["CONFIRMED", "PENDING_CONFIRMATION", "COMPLETED"] = "PENDING_CONFIRMATION"
    evidence_reference: str | None = None
    manually_edited: bool = False


class ProjectBrief(BaseModel):
    """Structured, editable project brief generated from validated state."""

    title: str
    overview: str
    objective: str
    confirmed_requirements: list[str] = Field(default_factory=list)
    confirmed_deliverables: list[str] = Field(default_factory=list)
    unclear_requirements: list[str] = Field(default_factory=list)
    missing_information: list[str] = Field(default_factory=list)
    technical_constraints: list[str] = Field(default_factory=list)
    project_dependencies: list[str] = Field(default_factory=list)
    acceptance_criteria: list[str] = Field(default_factory=list)
    open_decisions: list[str] = Field(default_factory=list)
    items_requiring_confirmation: list[str] = Field(default_factory=list)
    manually_edited: bool = False


class ReadinessResult(BaseModel):
    """Deterministic Ready-to-Quote evaluation."""

    status: Literal["READY_TO_QUOTE", "NOT_READY_TO_QUOTE", "NEEDS_HUMAN_REVIEW"]
    blocking_decisions: list[str] = Field(default_factory=list)
    non_blocking_decisions: list[str] = Field(default_factory=list)
    explanation: str
    recommended_actions: list[str] = Field(default_factory=list)


ChangeType = Literal[
    "NEWLY_CONFIRMED",
    "NEWLY_ADDED",
    "UPDATED",
    "STILL_UNCLEAR",
    "RESOLVED",
    "CONFLICTED",
    "UNCHANGED",
]


class RequirementChange(BaseModel):
    """Single item in the comparison between previous analysis and client reply."""

    change_type: ChangeType
    topic: str
    previous_value: str | None = None
    new_value: str | None = None
    explanation: str
    related_requirement_id: str | None = None
    requires_human_review: bool = False


class ApprovalRecord(BaseModel):
    """Explicit human approval state for the project brief."""

    status: Literal["pending", "approved"] = "pending"
    reviewed_by: str | None = None
    approved_at: str | None = None
    outstanding_warnings: list[str] = Field(default_factory=list)
    notes: str | None = None


# --- Request / Response Contracts for Phase 3 Endpoints ---


class GenerateFromAnalysisRequest(BaseModel):
    """Input containing validated analysis state."""

    analysis: AnalyzeResponse
    existing_questions: list[ClarificationQuestion] = Field(default_factory=list)
    existing_deliverables: list[DeliverableItem] = Field(default_factory=list)
    existing_brief: ProjectBrief | None = None


class QuestionsResponse(BaseModel):
    questions: list[ClarificationQuestion]


class DeliverablesResponse(BaseModel):
    deliverables: list[DeliverableItem]


class BriefResponse(BaseModel):
    brief: ProjectBrief


class ReadyCheckRequest(BaseModel):
    analysis: AnalyzeResponse
    deliverables: list[DeliverableItem] = Field(default_factory=list)
    questions: list[ClarificationQuestion] = Field(default_factory=list)


class ReplyAnalyzeRequest(BaseModel):
    original_message: str = Field(..., min_length=1)
    previous_analysis: AnalyzeResponse
    client_reply: str = Field(..., min_length=1, max_length=15000)
    existing_questions: list[ClarificationQuestion] = Field(default_factory=list)
    existing_deliverables: list[DeliverableItem] = Field(default_factory=list)
    existing_brief: ProjectBrief | None = None


class ReplyAnalyzeResponse(BaseModel):
    reply_analysis: AnalyzeResponse
    updated_analysis: AnalyzeResponse
    changes: list[RequirementChange] = Field(default_factory=list)
    questions: list[ClarificationQuestion] = Field(default_factory=list)
    deliverables: list[DeliverableItem] = Field(default_factory=list)
    brief: ProjectBrief
    readiness: ReadinessResult


class CompareRequest(BaseModel):
    previous_analysis: AnalyzeResponse
    reply_analysis: AnalyzeResponse
    updated_analysis: AnalyzeResponse


class CompareResponse(BaseModel):
    changes: list[RequirementChange]


class ApproveBriefRequest(BaseModel):
    brief: ProjectBrief
    readiness: ReadinessResult
    requirements: list[Requirement] = Field(default_factory=list)
    missing_information: list[MissingInfoItem] = Field(default_factory=list)
    reviewer_label: str = "Session Reviewer"
    notes: str | None = None


class ApproveBriefResponse(BaseModel):
    approved: bool
    approval: ApprovalRecord
    brief: ProjectBrief
