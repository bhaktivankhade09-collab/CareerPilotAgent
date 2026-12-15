import json
import re
from typing import Annotated, Literal

from pydantic import BaseModel, Field, TypeAdapter, ValidationError

InterviewCategory = Literal["technical", "conceptual", "scenario", "project", "hr"]

class InterviewQuestion(BaseModel):
    question: str = Field(min_length=12, max_length=600)
    category: InterviewCategory

class InterviewQuestionSet(BaseModel):
    questions: list[InterviewQuestion] = Field(min_length=3, max_length=5)


def question_output_schema(category: str) -> dict:
    """Ollama grammar-constrained output schema for the selected category."""
    return {
        "type": "object",
        "additionalProperties": False,
        "required": ["questions"],
        "properties": {
            "questions": {
                "type": "array",
                "minItems": 3,
                "maxItems": 5,
                "items": {
                    "type": "object",
                    "additionalProperties": False,
                    "required": ["question", "category"],
                    "properties": {
                        "question": {"type": "string"},
                        "category": {"type": "string", "enum": [category]},
                    },
                },
            },
        },
    }

class InterviewQuestionRequest(BaseModel):
    target_role: str = Field(min_length=1, max_length=160)
    current_level: str = Field(default="Student / Entry Level", max_length=100)
    category: InterviewCategory = "technical"
    skills: list[str] = Field(default_factory=list, max_length=30)
    avoid_questions: list[str] = Field(default_factory=list, max_length=10)

class InterviewEvaluationRequest(BaseModel):
    question: str = Field(min_length=5, max_length=2000)
    answer: str = Field(min_length=5, max_length=5000)

class InterviewRubric(BaseModel):
    technical_correctness: int = Field(ge=1, le=5)
    conceptual_understanding: int = Field(ge=1, le=5)
    completeness: int = Field(ge=1, le=5)
    clarity: int = Field(ge=1, le=5)
    relevant_examples: int = Field(ge=1, le=5)

class InterviewEvaluation(BaseModel):
    rubric: InterviewRubric
    strengths: list[Annotated[str, Field(min_length=1, max_length=300)]] = Field(min_length=1, max_length=3)
    mistakes: list[Annotated[str, Field(min_length=1, max_length=300)]] = Field(max_length=3)
    missing_concepts: list[Annotated[str, Field(min_length=1, max_length=300)]] = Field(max_length=3)
    suggested_answer: str = Field(min_length=20, max_length=1200)
    revision_topics: list[Annotated[str, Field(min_length=1, max_length=300)]] = Field(min_length=1, max_length=3)


def evaluation_output_schema() -> dict:
    """Constrain Ollama to the exact structured rubric consumed by the UI."""
    score = {"type": "integer", "minimum": 1, "maximum": 5}
    feedback_list = {"type": "array", "maxItems": 3, "items": {"type": "string", "minLength": 1, "maxLength": 300}}
    rubric_fields = [
        "technical_correctness", "conceptual_understanding", "completeness", "clarity", "relevant_examples",
    ]
    return {
        "type": "object",
        "additionalProperties": False,
        "required": ["rubric", "strengths", "mistakes", "missing_concepts", "suggested_answer", "revision_topics"],
        "properties": {
            "rubric": {
                "type": "object", "additionalProperties": False, "required": rubric_fields,
                "properties": {field: score for field in rubric_fields},
            },
            "strengths": {**feedback_list, "minItems": 1},
            "mistakes": feedback_list,
            "missing_concepts": feedback_list,
            "suggested_answer": {"type": "string", "minLength": 20, "maxLength": 1200},
            "revision_topics": {**feedback_list, "minItems": 1},
        },
    }

_CATEGORY_ALIASES = {
    "technical": "technical", "conceptual": "conceptual",
    "scenario": "scenario", "scenario based": "scenario", "scenario-based": "scenario",
    "project": "project", "project based": "project", "project-based": "project",
    "hr": "hr", "behavioral": "hr",
}

def _json_payload(text: str):
    cleaned = re.sub(r"^\s*\x60{3}(?:json)?\s*|\s*\x60{3}\s*$", "", text.strip(), flags=re.IGNORECASE)
    decoder = json.JSONDecoder()
    for start, char in enumerate(cleaned):
        if char not in "[{":
            continue
        try:
            parsed, _ = decoder.raw_decode(cleaned[start:])
            return parsed
        except json.JSONDecodeError:
            continue
    raise ValueError("No valid JSON object or array was found in model output.")

def parse_question_set(text: str, expected_category: str) -> list[dict]:
    parsed = _json_payload(text)
    if isinstance(parsed, dict):
        parsed = parsed.get("questions")
    target_category = _CATEGORY_ALIASES.get(expected_category.lower(), expected_category.lower())
    if not isinstance(parsed, list):
        raise ValueError("The model response must contain a list of questions.")
    # Small local models sometimes use display labels such as "Technical" or
    # "Behavioral" despite the JSON constraint. Normalize known labels before
    # schema validation; unknown categories remain invalid.
    normalized = []
    for item in parsed:
        if isinstance(item, dict) and isinstance(item.get("category"), str):
            item = {**item, "category": _CATEGORY_ALIASES.get(item["category"].lower(), item["category"].lower())}
        normalized.append(item)
    questions = TypeAdapter(list[InterviewQuestion]).validate_python(normalized)
    unique, seen = [], set()
    for item in questions:
        normalized_category = _CATEGORY_ALIASES.get(item.category.lower(), item.category.lower())
        if normalized_category != target_category:
            raise ValueError("Generated questions did not match the selected interview category.")
        fingerprint = re.sub(r"[^a-z0-9]+", " ", item.question.casefold()).strip()
        if fingerprint not in seen:
            seen.add(fingerprint)
            unique.append({"question": item.question.strip(), "category": normalized_category})
    if len(unique) < 3:
        raise ValueError("The model returned fewer than three distinct questions.")
    return unique[:5]

def parse_evaluation(text: str) -> dict:
    parsed = _json_payload(text)
    try:
        return InterviewEvaluation.model_validate(parsed).model_dump()
    except ValidationError as exc:
        issues = "; ".join(
            f"{'.'.join(str(part) for part in item['loc'])}: {item['msg']}"
            for item in exc.errors(include_input=False)
        )
        raise ValueError(f"The model returned an invalid interview evaluation ({issues}).") from exc
