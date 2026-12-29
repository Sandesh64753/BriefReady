"""Groq structured extraction provider using OpenAI-compatible REST API via httpx."""

import httpx

from app.schemas.analysis import LLMExtractionResult
from app.services.llm.base import (
    EXTRACTION_SYSTEM_PROMPT,
    LLMConfigurationError,
    LLMInvalidOutputError,
    LLMProvider,
    LLMProviderError,
    LLMRateLimitError,
    LLMTimeoutError,
    parse_llm_json_output,
)

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"


class GroqProvider(LLMProvider):
    """Modular Groq provider."""

    provider_name = "groq"

    def __init__(
        self,
        api_key: str,
        model_name: str = "llama-3.3-70b-versatile",
        timeout_seconds: float = 30.0,
    ) -> None:
        if not api_key.strip():
            raise LLMConfigurationError("GROQ_API_KEY is not configured on the backend.")
        self._api_key = api_key.strip()
        self.model_name = model_name
        self._timeout = timeout_seconds

    async def extract_requirements(
        self,
        client_message: str,
        context_summary: str | None = None,
    ) -> LLMExtractionResult:
        user_content = (
            f"PRIOR PROJECT CONTEXT (for reference only — extract evidence ONLY from the new client message below):\n"
            f"{context_summary}\n\n"
            f"NEW CLIENT MESSAGE:\n{client_message}"
            if context_summary
            else f"Client message:\n{client_message}"
        )
        payload = {
            "model": self.model_name,
            "temperature": 0.1,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": EXTRACTION_SYSTEM_PROMPT},
                {"role": "user", "content": user_content},
            ],
        }

        try:
            async with httpx.AsyncClient(timeout=self._timeout) as client:
                response = await client.post(
                    GROQ_API_URL,
                    headers={"Authorization": f"Bearer {self._api_key}"},
                    json=payload,
                )
        except httpx.TimeoutException as exc:
            raise LLMTimeoutError() from exc
        except httpx.HTTPError as exc:
            raise LLMProviderError("Unable to reach Groq API.") from exc

        if response.status_code == 429:
            raise LLMRateLimitError()
        if response.status_code >= 400:
            raise LLMProviderError(
                f"Groq API returned status {response.status_code}.",
                status_code=502,
            )

        try:
            data = response.json()
            text = data["choices"][0]["message"]["content"]
        except (ValueError, KeyError, IndexError, TypeError) as exc:
            raise LLMInvalidOutputError("Unexpected response structure from Groq.") from exc

        return parse_llm_json_output(text)
