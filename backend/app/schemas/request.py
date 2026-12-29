"""API request schemas."""

from pydantic import BaseModel, Field, field_validator

MAX_CLIENT_MESSAGE_LENGTH = 15000


class AnalyzeRequest(BaseModel):
    """Request payload for submitting a client message for brief analysis."""

    client_message: str = Field(
        ...,
        description="Original unstructured client message.",
        max_length=MAX_CLIENT_MESSAGE_LENGTH,
    )

    @field_validator("client_message", mode="before")
    @classmethod
    def trim_and_validate_message(cls, value: object) -> str:
        """Trim whitespace and ensure the client message is non-empty."""
        if not isinstance(value, str):
            raise TypeError("client_message must be a string.")
        trimmed = value.strip()
        if not trimmed:
            raise ValueError("client_message must not be empty.")
        if len(trimmed) > MAX_CLIENT_MESSAGE_LENGTH:
            raise ValueError(
                f"client_message must not exceed {MAX_CLIENT_MESSAGE_LENGTH} characters."
            )
        return trimmed
