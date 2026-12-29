"""Foundational requirement and brief schemas."""

from enum import Enum

from pydantic import BaseModel, Field


class RequirementStatus(str, Enum):
    """Verification status for every extracted or expected requirement."""

    CONFIRMED = "CONFIRMED"
    UNCLEAR = "UNCLEAR"
    MISSING = "MISSING"


class RequirementItem(BaseModel):
    """Single requirement item with traceable evidence."""

    id: str
    category: str
    statement: str
    status: RequirementStatus
    evidence_quote: str | None = Field(
        default=None,
        description="Exact substring from the original client message supporting this item.",
    )
    is_negated: bool = False
    clarification_note: str | None = None
