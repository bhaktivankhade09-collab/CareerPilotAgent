import json
import asyncio

import pytest
from fastapi import HTTPException

from app.main import app
from app.schemas.interview import InterviewQuestionRequest, InterviewQuestionSet


def _endpoint():
    route = next(item for item in app.routes if getattr(item, "path", None) == "/api/interview/questions")
    return route.endpoint.__wrapped__


def _questions(category="technical"):
    return json.dumps({"questions": [
        {"question": "How would you test an API endpoint for invalid input?", "category": category},
        {"question": "Which data structure would you choose for fast lookups, and why?", "category": category},
        {"question": "How would you investigate a slow database query?", "category": category},
        {"question": "What trade-off would you consider when designing this service?", "category": category},
    ]})


def test_question_endpoint_uses_structured_model_output_and_returns_valid_questions(monkeypatch):
    captured = {}

    async def fake_generate(prompt, system="", output_format=None, max_tokens=None, temperature=None):
        captured.update(prompt=prompt, system=system, output_format=output_format, max_tokens=max_tokens, temperature=temperature)
        return _questions()

    monkeypatch.setattr("app.ai.ollama_client.ollama_generate", fake_generate)
    response = asyncio.run(_endpoint()(None, InterviewQuestionRequest(
        target_role="Backend Developer", current_level="Intermediate",
        category="technical", skills=["Python", "SQL"],
    ), {"uid": "interview-test-student"}))

    body = InterviewQuestionSet.model_validate(response).model_dump()
    assert len(body["questions"]) == 4
    assert all(item["category"] == "technical" for item in body["questions"])
    assert "Backend Developer" in captured["prompt"]
    assert "Intermediate" in captured["prompt"]
    assert captured["output_format"]["properties"]["questions"]["items"]["properties"]["category"]["enum"] == ["technical"]
    assert captured["temperature"] == 0.2


def test_question_endpoint_retries_once_for_invalid_output_then_succeeds(monkeypatch):
    calls = 0

    async def fake_generate(*args, **kwargs):
        nonlocal calls
        calls += 1
        return "not json" if calls == 1 else _questions("hr")

    monkeypatch.setattr("app.ai.ollama_client.ollama_generate", fake_generate)
    response = asyncio.run(_endpoint()(None, InterviewQuestionRequest(
        target_role="Data Analyst", category="hr", skills=[],
    ), {"uid": "interview-test-student"}))
    assert len(response["questions"]) == 4
    assert calls == 2
    assert all(item["category"] == "hr" for item in response["questions"])


def test_question_endpoint_returns_safe_error_when_model_is_unavailable(monkeypatch):
    async def unavailable(*args, **kwargs):
        raise RuntimeError("internal connection detail")

    monkeypatch.setattr("app.ai.ollama_client.ollama_generate", unavailable)
    with pytest.raises(HTTPException) as raised:
        asyncio.run(_endpoint()(None, InterviewQuestionRequest(target_role="Backend Developer"), {"uid": "interview-test-student"}))
    assert raised.value.status_code == 503
    assert raised.value.detail == "Interview questions are temporarily unavailable. Please try again."
    assert "internal connection detail" not in str(raised.value.detail)
