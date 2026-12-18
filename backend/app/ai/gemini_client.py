"""Centralized asynchronous Gemini API client for CareerPilot's LLM features."""

import asyncio
import logging
from typing import Any

from google import genai
from google.genai import types

from app.core.config import get_settings

logger = logging.getLogger(__name__)
_client: genai.Client | None = None
_client_key: str | None = None


class GeminiServiceError(RuntimeError):
    """A provider failure that can be handled without exposing request data."""

    def __init__(self, message: str, *, kind: str = "provider_error"):
        super().__init__(message)
        self.kind = kind


def _get_client() -> genai.Client:
    global _client, _client_key
    settings = get_settings()
    api_key = settings.gemini_api_key.strip()
    if not api_key:
        raise GeminiServiceError("Gemini API key is not configured.", kind="configuration")
    if _client is None or _client_key != api_key:
        _client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(timeout=int(settings.model_timeout * 1000)),
        )
        _client_key = api_key
    return _client


async def close_gemini_client() -> None:
    """Close the async transport at application shutdown."""
    global _client, _client_key
    if _client is not None:
        await _client.aio.aclose()
        _client = None
        _client_key = None


def _provider_error_kind(exc: Exception) -> str:
    code = getattr(exc, "code", None) or getattr(exc, "status_code", None)
    message = str(getattr(exc, "message", "") or "").lower()
    if code == 429 or "429" in message or "resource_exhausted" in message:
        if "quota" in message or "resource_exhausted" in message or "daily" in message:
            return "quota_exhausted"
        return "rate_limited"
    return "provider_error"


async def gemini_generate(
    prompt: str,
    system: str = "",
    output_schema: dict[str, Any] | None = None,
    max_tokens: int | None = None,
    temperature: float | None = None,
) -> str:
    """Generate text with the Gemini Interactions API and optional JSON schema."""
    settings = get_settings()
    if len(prompt) > settings.max_input_length:
        raise ValueError("Input is longer than the configured limit.")
    client = _get_client()
    generation_config: dict[str, Any] = {
        "max_output_tokens": min(settings.max_output_tokens, max_tokens or settings.max_output_tokens),
    }
    if temperature is not None:
        generation_config["temperature"] = temperature
    request: dict[str, Any] = {
        "model": settings.gemini_model,
        "input": prompt,
        "system_instruction": system or None,
        "generation_config": generation_config,
        # CareerPilot already stores authorized history in Firestore.
        "store": False,
    }
    if output_schema is not None:
        request["response_format"] = {
            "type": "text",
            "mime_type": "application/json",
            "schema": output_schema,
        }
    try:
        response = await asyncio.wait_for(
            client.aio.interactions.create(**request),
            timeout=settings.model_timeout,
        )
    except asyncio.TimeoutError as exc:
        logger.warning("Gemini request timed out.")
        raise GeminiServiceError("Gemini request timed out.", kind="timeout") from exc
    except Exception as exc:
        kind = _provider_error_kind(exc)
        # Provider messages can contain submitted text; log only safe metadata.
        logger.warning("Gemini request failed (kind=%s, code=%s).", kind, getattr(exc, "code", None))
        raise GeminiServiceError("Gemini request failed.", kind=kind) from exc

    try:
        text = getattr(response, "output_text", None)
    except Exception:
        text = None
    if not isinstance(text, str) or not text.strip():
        raise GeminiServiceError("Gemini returned an empty response.", kind="invalid_response")
    return text.strip()
