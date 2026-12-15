import json

import pytest

from app.schemas.interview import evaluation_output_schema, parse_evaluation, parse_question_set, question_output_schema


def test_question_parser_accepts_fenced_json_and_normalizes_category():
    body = json.dumps([
        {"question": "How would you validate an API request?", "category": "technical"},
        {"question": "How do you test an async request?", "category": "technical"},
        {"question": "How would you handle a failed dependency?", "category": "technical"},
    ])
    fence = chr(96) * 3
    questions = parse_question_set("Here are questions:\n" + fence + "json\n" + body + "\n" + fence, "technical")
    assert len(questions) == 3
    assert all(item["category"] == "technical" for item in questions)


def test_question_parser_rejects_wrong_category_and_duplicates():
    duplicate_output = json.dumps([
        {"question": "Describe how you would respond to a production outage.", "category": "scenario"},
        {"question": "Describe how you would respond to a production outage!", "category": "scenario"},
        {"question": "How would you prioritize the first investigation step?", "category": "scenario"},
    ])
    with pytest.raises(ValueError):
        parse_question_set(duplicate_output, "scenario")
    mismatch_output = json.dumps([
        {"question": "Explain a data structure you have studied.", "category": "technical"},
        {"question": "Compare two search approaches.", "category": "technical"},
        {"question": "How would you test the implementation?", "category": "technical"},
    ])
    with pytest.raises(ValueError):
        parse_question_set(mismatch_output, "hr")


def test_question_parser_accepts_model_display_category_aliases():
    body = json.dumps({"questions": [
        {"question": "How would you test a new API endpoint?", "category": "Technical"},
        {"question": "What trade-offs affect your chosen data structure?", "category": "TECHNICAL"},
        {"question": "How would you diagnose a failing integration?", "category": "technical"},
    ]})
    assert len(parse_question_set(body, "technical")) == 3


def test_question_output_schema_constrains_category_and_shape():
    schema = question_output_schema("technical")
    item_schema = schema["properties"]["questions"]["items"]
    assert schema["required"] == ["questions"]
    assert item_schema["additionalProperties"] is False
    assert item_schema["properties"]["category"]["enum"] == ["technical"]
    assert schema["properties"]["questions"]["minItems"] == 3


def test_evaluation_output_schema_requires_all_rubric_fields():
    schema = evaluation_output_schema()
    assert schema["additionalProperties"] is False
    assert "suggested_answer" in schema["required"]
    rubric = schema["properties"]["rubric"]
    assert rubric["required"] == [
        "technical_correctness", "conceptual_understanding", "completeness", "clarity", "relevant_examples",
    ]
    assert rubric["properties"]["clarity"]["maximum"] == 5


def test_evaluation_schema_checks_rubric_and_feedback_fields():
    result = parse_evaluation(json.dumps({
        "rubric": {
            "technical_correctness": 4,
            "conceptual_understanding": 3,
            "completeness": 3,
            "clarity": 4,
            "relevant_examples": 2,
        },
        "strengths": ["Clear summary"],
        "mistakes": [],
        "missing_concepts": ["Complexity"],
        "suggested_answer": "A more complete answer.",
        "revision_topics": ["Complexity analysis"],
    }))
    assert result["rubric"]["technical_correctness"] == 4
    assert result["missing_concepts"] == ["Complexity"]
