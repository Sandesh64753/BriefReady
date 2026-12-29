"""Base LLM provider contract, exceptions, and shared extraction prompt."""

import json
import re
from abc import ABC, abstractmethod

from pydantic import ValidationError

from app.schemas.analysis import LLMExtractionResult

EXTRACTION_SYSTEM_PROMPT = """You are a precise requirement extraction assistant for BriefReady.
Your job is to interpret an unstructured client message and return ONLY valid JSON matching the schema below.

STRICT RULES:
1. Never invent features, requirements, or scope that the client did not state.
   For example, if the client says "I need a website for my bakery", do NOT add payment gateway, admin dashboard, inventory management, or delivery tracking.
2. Copy `evidence` verbatim as an exact substring from the client's message whenever possible. Do not paraphrase evidence.
3. If a field in `project` is not mentioned, set it to null (or [] for lists).
4. If the client explicitly rejects or excludes something (e.g., "I do not want online payment", "No mobile app needed"), set `is_negated: true` and `initial_status: "excluded"`, and preserve the exact negative quote in `evidence`.
5. If a requirement is vague or ambiguous (e.g., "modern", "soon", "limited budget", "not sure"), set `initial_status: "unclear"` and explain why in `ambiguity_reason`.
6. Split distinct requirements into separate items in `requirements` with unique IDs like "REQ-001", "REQ-002", etc.

JSON SCHEMA:
{
  "project": {
    "project_type": string | null,
    "project_objective": string | null,
    "business_domain": string | null,
    "summary": string | null,
    "budget_mentioned": string | null,
    "deadline_mentioned": string | null,
    "timeline_mentioned": string | null,
    "deliverables_mentioned": [string],
    "constraints": [string],
    "exclusions": [string]
  },
  "requirements": [
    {
      "id": "REQ-001",
      "description": string,
      "category": "objective|functional|non_functional|feature|design|deliverable|integration|technical_constraint|budget|deadline|timeline|responsibility|resource|acceptance_criteria|dependency|scope_boundary|other",
      "evidence": string | null,
      "initial_status": "confirmed" | "unclear" | "excluded",
      "ambiguity_reason": string | null,
      "is_negated": boolean,
      "needs_review": boolean
    }
  ]
}"""


class LLMProviderError(Exception):
    """Base error for LLM provider failures."""

    def __init__(self, message: str, status_code: int = 502) -> None:
        self.message = message
        self.status_code = status_code
        super().__init__(message)


class LLMConfigurationError(LLMProviderError):
    """Raised when the configured LLM provider is missing credentials or invalid."""

    def __init__(self, message: str) -> None:
        super().__init__(message, status_code=503)


class LLMRateLimitError(LLMProviderError):
    """Raised when the LLM provider returns HTTP 429 rate limit."""

    def __init__(
        self,
        message: str = "Requirement analysis is temporarily unavailable due to rate limits. Please try again shortly.",
    ) -> None:
        super().__init__(message, status_code=429)


class LLMTimeoutError(LLMProviderError):
    """Raised when the LLM provider request times out."""

    def __init__(
        self,
        message: str = "The analysis is taking longer than expected. Please retry.",
    ) -> None:
        super().__init__(message, status_code=504)


class LLMInvalidOutputError(LLMProviderError):
    """Raised when the LLM returns malformed or schema-invalid JSON."""

    def __init__(
        self,
        message: str = "Requirement analysis returned an unexpected format. Please try again.",
    ) -> None:
        super().__init__(message, status_code=502)


def parse_llm_json_output(raw_text: str) -> LLMExtractionResult:
    """Parse and Pydantic-validate raw JSON text returned by an LLM."""
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)

    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise LLMInvalidOutputError("AI provider returned malformed JSON.") from exc

    try:
        return LLMExtractionResult.model_validate(parsed)
    except ValidationError as exc:
        raise LLMInvalidOutputError("AI provider output failed schema validation.") from exc


class LLMProvider(ABC):
    """Abstract interface for structured requirement extraction providers."""

    provider_name: str
    model_name: str

    @abstractmethod
    async def extract_requirements(
        self,
        client_message: str,
        context_summary: str | None = None,
    ) -> LLMExtractionResult:
        """Extract structured requirements and project metadata from client_message."""
