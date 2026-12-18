"""Opt-in live API test; set RUN_GEMINI_INTEGRATION=1 after owner approval."""

import os
import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.core.security import require_student
from app.main import app


@pytest.mark.integration
def test_real_gemini_interview_practice_flow():
    if os.getenv("RUN_GEMINI_INTEGRATION") != "1":
        pytest.skip("Set RUN_GEMINI_INTEGRATION=1 only after approving live Gemini API requests.")
    settings = get_settings()
    if not settings.gemini_api_key.strip():
        pytest.skip("Set GEMINI_API_KEY before running the live Gemini integration test.")

    app.dependency_overrides[require_student] = lambda: {"uid": "gemini-interview-integration", "email": ""}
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
                "answer": "I would validate data at the API boundary, return a clear client error for invalid input, and test valid and invalid cases.",
            })
            assert answer_response.status_code == 200, answer_response.text
            feedback = answer_response.json()["evaluation"]
            assert 1 <= feedback["rubric"]["technical_correctness"] <= 5
            assert feedback["suggested_answer"].strip()
    finally:
        app.dependency_overrides.clear()
