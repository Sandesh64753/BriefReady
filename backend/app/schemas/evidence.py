"""Evidence verification schemas."""

from typing import Literal

from pydantic import BaseModel, Field

EvidenceStatus = Literal["verified", "partially_verified", "not_found", "requires_review"]


class EvidenceVerification(BaseModel):
    """Deterministic Python evidence verification result."""

    status: EvidenceStatus
    matched_text: str | None = None
    start_offset: int | None = None
    end_offset: int | None = None
    similarity_score: float = Field(default=0.0, ge=0.0, le=1.0)
    reason: str
