"""Complete Phase 2 analysis response and LLM extraction schemas."""

from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.project import ProjectInfo
from app.schemas.requirement import ExtractedRequirement, Requirement


class LLMExtractionResult(BaseModel):
    """Strict Pydantic contract for raw LLM JSON output."""

    project: ProjectInfo = Field(default_factory=ProjectInfo)
    requirements: list[ExtractedRequirement] = Field(default_factory=list)


class MissingInfoItem(BaseModel):
    """Deterministic missing project information item."""

    id: str = "MISS-001"
    field_name: str
    field: str = ""
    description: str
    reason: str
    priority: Literal["HIGH", "MEDIUM", "LOW"]
    status: Literal[
        "MISSING", "PARTIALLY_AVAILABLE", "NEEDS_CLARIFICATION", "RESOLVED", "missing"
    ] = "MISSING"
    blocking_for_quote: bool = True


class AnalysisSummary(BaseModel):
    """Counts across verified, unclear, missing, and review-flagged items."""

    confirmed_count: int = Field(default=0, ge=0)
    unclear_count: int = Field(default=0, ge=0)
    missing_count: int = Field(default=0, ge=0)
    excluded_count: int = Field(default=0, ge=0)
    requires_review_count: int = Field(default=0, ge=0)


class ProcessingMetadata(BaseModel):
    """Safe metadata about the analysis run (no secrets, no raw client text)."""

    provider: str
    model: str
    processing_time_ms: int = Field(default=0, ge=0)
    engine_version: str = "phase_2_evidence_engine"


class AnalyzeResponse(BaseModel):
    """Complete validated Phase 2 analysis response."""

    success: bool = True
    project: ProjectInfo
    requirements: list[Requirement] = Field(default_factory=list)
    excluded_requirements: list[Requirement] = Field(default_factory=list)
    missing_information: list[MissingInfoItem] = Field(default_factory=list)
    summary: AnalysisSummary
    processing_status: Literal["completed"] = "completed"
    metadata: ProcessingMetadata
