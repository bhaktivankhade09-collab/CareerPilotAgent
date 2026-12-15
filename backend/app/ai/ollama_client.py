import asyncio
import httpx
from app.core.config import get_settings

_inference_slots = asyncio.Semaphore(1)
_client: httpx.AsyncClient | None = None


class IncompleteModelResponse(RuntimeError):
    """Raised when Ollama reports that generation stopped at the token limit."""

async def close_ollama_client():
    global _client
    if _client is not None:
        await _client.aclose()
        _client = None

async def ollama_generate(
    prompt: str,
    system: str = "",
    output_format: str | dict | None = None,
    max_tokens: int | None = None,
    temperature: float | None = None,
) -> str:
    global _client
    settings = get_settings()
    if len(prompt) > settings.max_input_length:
        raise ValueError("Input is longer than the configured limit.")
    try:
        if _client is None:
            _client = httpx.AsyncClient(timeout=httpx.Timeout(settings.model_timeout), limits=httpx.Limits(max_connections=2, max_keepalive_connections=2))
        body = {
                "model": settings.ollama_model,
                "system": system,
                "prompt": prompt,
                "stream": False,
                "keep_alive": "10m",
                "options": {
                    "num_predict": min(settings.max_output_tokens, max_tokens or settings.max_output_tokens),
                    "num_ctx": settings.max_context_tokens,
                },
            }
        if temperature is not None:
            body["options"]["temperature"] = temperature
        if output_format is not None:
            body["format"] = output_format
        async with _inference_slots:
            response = await _client.post(f"{settings.ollama_base_url.rstrip('/')}/api/generate", json=body)
            response.raise_for_status()
            payload = response.json()
            result = payload["response"]
            if not isinstance(result, str) or not result.strip():
                raise RuntimeError("The local model returned an empty answer. Please try again.")
            if payload.get("done") is False or payload.get("done_reason") in {"length", "max_tokens"}:
                raise IncompleteModelResponse("Ollama stopped before completing the structured response.")
            return result.strip()
    except RuntimeError:
        raise
    except (httpx.HTTPError, KeyError, ValueError) as exc:
        raise RuntimeError("Local Ollama request failed or timed out. Confirm Ollama is running and the configured model is installed, then retry.") from exc
