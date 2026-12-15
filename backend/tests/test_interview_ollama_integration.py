"""Opt-in live tests; requires Ollama and the configured model to be running."""

import httpx
import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.core.security import require_student
from app.main import app


@pytest.mark.integration
def test_real_ollama_interview_practice_flow():
    settings = get_settings()
    try:
        health = httpx.get(f"{settings.ollama_base_url.rstrip('/')}/api/tags", timeout=5).json()
    except httpx.HTTPError as exc:
        pytest.skip(f"Ollama is not reachable: {exc}")
    installed = {item.get("name") for item in health.get("models", [])}
    if settings.ollama_model not in installed:
        pytest.skip(f"Configured model {settings.ollama_model!r} is not installed in Ollama.")

    app.dependency_overrides[require_student] = lambda: {"uid": "ollama-interview-integration", "email": ""}
    try:
        with TestClient(app) as client:
            question_sets = {}
            for category, level in (("technical", "Beginner"), ("hr", "Intermediate")):
                response = client.post("/api/interview/questions", json={
                    "target_role": "Backend Developer",
                    "current_level": level,
                    "category": category,
                    "skills": ["Python", "SQL", "REST APIs"],
                    "avoid_questions": [],
                })
                assert response.status_code == 200, response.text
                questions = response.json()["questions"]
                assert 3 <= len(questions) <= 5
                assert all(item["category"] == category for item in questions)
                assert len({item["question"].casefold().strip() for item in questions}) == len(questions)
                question_sets[category] = questions

            answer_response = client.post("/api/interview/evaluate", json={
                "question": question_sets["technical"][0]["question"],
                "answer": "I would validate the request at the API boundary, return a clear 4xx response for invalid data, and add tests for valid and invalid cases.",
            })
            assert answer_response.status_code == 200, answer_response.text
            feedback = answer_response.json()["evaluation"]
            assert 1 <= feedback["rubric"]["technical_correctness"] <= 5
            assert feedback["suggested_answer"].strip()
    finally:
        app.dependency_overrides.clear()
