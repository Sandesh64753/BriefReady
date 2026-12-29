"""Extracted project metadata schema."""

from pydantic import BaseModel, Field


class ProjectInfo(BaseModel):
    """High-level project context extracted from the client message."""

    project_type: str | None = None
    project_objective: str | None = None
    business_domain: str | None = None
    summary: str | None = None
    budget_mentioned: str | None = None
    deadline_mentioned: str | None = None
    timeline_mentioned: str | None = None
    deliverables_mentioned: list[str] = Field(default_factory=list)
    constraints: list[str] = Field(default_factory=list)
    exclusions: list[str] = Field(default_factory=list)
