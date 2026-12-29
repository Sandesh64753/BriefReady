"""Google Gemini structured extraction provider using REST API via httpx."""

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

GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models"


class GeminiProvider(LLMProvider):
    """Modular Google Gemini provider."""

    provider_name = "gemini"

    def __init__(
        self,
        api_key: str,
        model_name: str = "gemini-2.5-flash",
        timeout_seconds: float = 30.0,
    ) -> None:
        if not api_key.strip():
            raise LLMConfigurationError("GEMINI_API_KEY is not configured on the backend.")
        self._api_key = api_key.strip()
        self.model_name = model_name
        self._timeout = timeout_seconds

    async def extract_requirements(
        self,
        client_message: str,
        context_summary: str | None = None,
    ) -> LLMExtractionResult:
        url = f"{GEMINI_API_BASE}/{self.model_name}:generateContent"
        user_content = (
            f"PRIOR PROJECT CONTEXT (for reference only — extract evidence ONLY from the new client message below):\n"
            f"{context_summary}\n\n"
            f"NEW CLIENT MESSAGE:\n{client_message}"
            if context_summary
            else f"Client message:\n{client_message}"
        )
        payload = {
            "system_instruction": {"parts": [{"text": EXTRACTION_SYSTEM_PROMPT}]},
            "contents": [
                {
                    "role": "user",
                    "parts": [{"text": user_content}],
                }
            ],
            "generationConfig": {
                "temperature": 0.1,
                "responseMimeType": "application/json",
            },
        }

        try:
            async with httpx.AsyncClient(timeout=self._timeout) as client:
                response = await client.post(
                    url,
                    params={"key": self._api_key},
                    json=payload,
                )
        except httpx.TimeoutException as exc:
            raise LLMTimeoutError() from exc
        except httpx.HTTPError as exc:
            raise LLMProviderError("Unable to reach Google Gemini API.") from exc

        if response.status_code == 429:
            raise LLMRateLimitError()
        if response.status_code >= 400:
            raise LLMProviderError(
                f"Google Gemini API returned status {response.status_code}.",
                status_code=502,
            )

        try:
            data = response.json()
            text = data["candidates"][0]["content"]["parts"][0]["text"]
        except (ValueError, KeyError, IndexError, TypeError) as exc:
            raise LLMInvalidOutputError(
                "Unexpected response structure from Google Gemini."
            ) from exc

        return parse_llm_json_output(text)
