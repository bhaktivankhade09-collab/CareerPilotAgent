import asyncio
from types import SimpleNamespace

import pytest

from app.ai import gemini_client
from app.ai.gemini_client import GeminiServiceError


class FakeProviderError(Exception):
    def __init__(self, code, message):
        super().__init__(message)
        self.code = code
        self.message = message


class FakeInteractions:
    def __init__(self, response=None, error=None):
        self.response = response
        self.error = error
        self.call = None

    async def create(self, **kwargs):
        self.call = kwargs
        if self.error:
            raise self.error
        return self.response


def test_gemini_generate_sends_structured_interaction_without_provider_storage(monkeypatch):
    interactions = FakeInteractions(SimpleNamespace(output_text='{"ok":true}'))
    fake_client = SimpleNamespace(aio=SimpleNamespace(interactions=interactions))
    monkeypatch.setattr(gemini_client, "_get_client", lambda: fake_client)
    result = asyncio.run(gemini_client.gemini_generate(
        "Generate data", system="System policy", output_schema={"type": "object"}, max_tokens=80, temperature=0.2,
    ))
    assert result == '{"ok":true}'
    assert interactions.call["model"] == gemini_client.get_settings().gemini_model
    assert interactions.call["input"] == "Generate data"
    assert interactions.call["response_format"]["mime_type"] == "application/json"
    assert interactions.call["response_format"]["schema"] == {"type": "object"}
    assert interactions.call["system_instruction"] == "System policy"
    assert interactions.call["store"] is False


@pytest.mark.parametrize(("provider_error", "expected_kind"), [
    (FakeProviderError(429, "RESOURCE_EXHAUSTED quota exceeded"), "quota_exhausted"),
    (FakeProviderError(429, "Too many requests"), "rate_limited"),
    (RuntimeError("network unavailable"), "provider_error"),
])
def test_gemini_generate_maps_provider_failures(provider_error, expected_kind, monkeypatch):
    fake_client = SimpleNamespace(aio=SimpleNamespace(interactions=FakeInteractions(error=provider_error)))
    monkeypatch.setattr(gemini_client, "_get_client", lambda: fake_client)
    with pytest.raises(GeminiServiceError) as raised:
        asyncio.run(gemini_client.gemini_generate("Request"))
    assert raised.value.kind == expected_kind


def test_gemini_generate_rejects_empty_provider_response(monkeypatch):
    fake_client = SimpleNamespace(aio=SimpleNamespace(interactions=FakeInteractions(SimpleNamespace(output_text="  "))))
    monkeypatch.setattr(gemini_client, "_get_client", lambda: fake_client)
    with pytest.raises(GeminiServiceError) as raised:
        asyncio.run(gemini_client.gemini_generate("Request"))
    assert raised.value.kind == "invalid_response"


def test_gemini_generate_enforces_input_limit(monkeypatch):
    monkeypatch.setattr(gemini_client, "_get_client", lambda: pytest.fail("Oversized input must not create client"))
    settings = gemini_client.get_settings()
    with pytest.raises(ValueError, match="configured limit"):
        asyncio.run(gemini_client.gemini_generate("x" * (settings.max_input_length + 1)))


def test_gemini_generate_handles_timeout(monkeypatch):
    async def slow_create(**kwargs):
        await asyncio.sleep(0.02)
    settings = SimpleNamespace(max_input_length=2000, max_output_tokens=100, model_timeout=0.001, gemini_model="test-model")
    fake_client = SimpleNamespace(aio=SimpleNamespace(interactions=SimpleNamespace(create=slow_create)))
    monkeypatch.setattr(gemini_client, "get_settings", lambda: settings)
    monkeypatch.setattr(gemini_client, "_get_client", lambda: fake_client)
    with pytest.raises(GeminiServiceError) as raised:
        asyncio.run(gemini_client.gemini_generate("Request"))
    assert raised.value.kind == "timeout"


def test_gemini_client_requires_backend_key(monkeypatch):
    monkeypatch.setattr(gemini_client, "get_settings", lambda: SimpleNamespace(gemini_api_key=""))
    with pytest.raises(GeminiServiceError) as raised:
        gemini_client._get_client()
    assert raised.value.kind == "configuration"
