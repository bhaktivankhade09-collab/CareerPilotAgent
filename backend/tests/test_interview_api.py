import json
import asyncio

import pytest
from fastapi import HTTPException

from app.main import app
from app.schemas.interview import InterviewEvaluationRequest, InterviewQuestionRequest, InterviewQuestionSet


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


def _evaluation():
    return json.dumps({
        "rubric": {"technical_correctness": 4, "conceptual_understanding": 4, "completeness": 3, "clarity": 5, "relevant_examples": 3},
        "strengths": ["Explained validation at the API boundary."],
        "mistakes": [],
        "missing_concepts": [],
        "suggested_answer": "Validate inputs at the API boundary and return clear errors for invalid data.",
        "revision_topics": ["Input validation"],
    })


def test_question_endpoint_uses_structured_model_output_and_returns_valid_questions(monkeypatch):
    captured = {}

    async def fake_generate(prompt, system="", output_schema=None, max_tokens=None, temperature=None):
        captured.update(prompt=prompt, system=system, output_schema=output_schema, max_tokens=max_tokens, temperature=temperature)
        return _questions()

    monkeypatch.setattr("app.ai.gemini_client.gemini_generate", fake_generate)
    response = asyncio.run(_endpoint()(None, InterviewQuestionRequest(
        target_role="Backend Developer", current_level="Intermediate",
        category="technical", skills=["Python", "SQL"],
    ), {"uid": "interview-test-student"}))

    body = InterviewQuestionSet.model_validate(response).model_dump()
    assert len(body["questions"]) == 4
    assert all(item["category"] == "technical" for item in body["questions"])
    assert "Backend Developer" in captured["prompt"]
    assert "Intermediate" in captured["prompt"]
    assert captured["output_schema"]["properties"]["questions"]["items"]["properties"]["category"]["enum"] == ["technical"]
    assert captured["temperature"] == 0.2


def test_question_endpoint_retries_once_for_invalid_output_then_succeeds(monkeypatch):
    calls = 0

    async def fake_generate(*args, **kwargs):
        nonlocal calls
        calls += 1
        return "not json" if calls == 1 else _questions("hr")

    monkeypatch.setattr("app.ai.gemini_client.gemini_generate", fake_generate)
    response = asyncio.run(_endpoint()(None, InterviewQuestionRequest(
        target_role="Data Analyst", category="hr", skills=[],
    ), {"uid": "interview-test-student"}))
    assert len(response["questions"]) == 4
    assert calls == 2
    assert all(item["category"] == "hr" for item in response["questions"])


def test_question_endpoint_returns_safe_error_when_model_is_unavailable(monkeypatch):
    async def unavailable(*args, **kwargs):
        from app.ai.gemini_client import GeminiServiceError
        raise GeminiServiceError("internal connection detail")

    monkeypatch.setattr("app.ai.gemini_client.gemini_generate", unavailable)
    with pytest.raises(HTTPException) as raised:
        asyncio.run(_endpoint()(None, InterviewQuestionRequest(target_role="Backend Developer"), {"uid": "interview-test-student"}))
    assert raised.value.status_code == 503
    assert raised.value.detail == "Interview questions are temporarily unavailable. Please try again."
    assert "internal connection detail" not in str(raised.value.detail)


@pytest.mark.parametrize("kind", ["quota_exhausted", "rate_limited"])
def test_question_endpoint_reports_provider_limits_without_leaking_details(monkeypatch, kind):
    from app.ai.gemini_client import GeminiServiceError

    async def limited(*args, **kwargs):
        raise GeminiServiceError("private provider detail", kind=kind)

    monkeypatch.setattr("app.ai.gemini_client.gemini_generate", limited)
    with pytest.raises(HTTPException) as raised:
        asyncio.run(_endpoint()(None, InterviewQuestionRequest(target_role="Backend Developer"), {"uid": "test"}))
    assert raised.value.status_code == 503
    assert "usage limit" in raised.value.detail
    assert "private provider detail" not in raised.value.detail


def test_answer_evaluation_uses_gemini_schema_and_returns_valid_feedback(monkeypatch):
    route = next(item for item in app.routes if getattr(item, "path", None) == "/api/interview/evaluate")
    captured = {}

    async def fake_generate(prompt, system="", output_schema=None, max_tokens=None, temperature=None):
        captured.update(prompt=prompt, system=system, output_schema=output_schema, max_tokens=max_tokens, temperature=temperature)
        return _evaluation()

    monkeypatch.setattr("app.ai.gemini_client.gemini_generate", fake_generate)
    response = asyncio.run(route.endpoint.__wrapped__(None, InterviewEvaluationRequest(
        question="How would you validate API input?", answer="I would validate it at the API boundary and test invalid cases."
    ), {"uid": "interview-test-student"}))

    assert response["evaluation"]["rubric"]["technical_correctness"] == 4
    assert response["evaluation"]["revision_topics"] == ["Input validation"]
    assert captured["output_schema"]["properties"]["rubric"]["properties"]["clarity"]["maximum"] == 5
    assert captured["temperature"] == 0.1
