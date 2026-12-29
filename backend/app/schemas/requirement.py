"""Requirement extraction and classification schemas."""

from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.evidence import EvidenceStatus, EvidenceVerification

RequirementCategory = Literal[
    "objective",
    "functional",
    "non_functional",
    "feature",
    "design",
    "deliverable",
    "integration",
    "technical_constraint",
    "budget",
    "deadline",
    "timeline",
    "responsibility",
    "resource",
    "acceptance_criteria",
    "dependency",
    "scope_boundary",
    "other",
]


class ExtractedRequirement(BaseModel):
    """Raw structured requirement returned by the LLM before Python verification."""

    id: str = Field(..., min_length=1)
    description: str = Field(..., min_length=1)
    category: str = Field(default="other")
    evidence: str | None = None
    initial_status: Literal["confirmed", "unclear", "excluded"] = "unclear"
    ambiguity_reason: str | None = None
    is_negated: bool = False
    needs_review: bool = False


class Requirement(BaseModel):
    """Verified and classified requirement returned by the API."""

    id: str
    description: str
    category: str
    status: Literal["confirmed", "unclear"]
    ai_status: Literal["confirmed", "unclear"] | None = None
    source: Literal["ORIGINAL_REQUEST", "CLIENT_REPLY"] = "ORIGINAL_REQUEST"
    evidence: str | None = None
    evidence_status: EvidenceStatus
    evidence_details: EvidenceVerification
    is_negated: bool = False
    is_excluded: bool = False
    has_contradiction: bool = False
    needs_review: bool = False
    manually_edited: bool = False
    review_reason: str | None = None
    clarification_reason: str | None = None
