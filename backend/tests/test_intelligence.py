from app.nlp.skill_extractor import extract_skills
from app.intelligence.skill_gap import analyze_gap, enrich_gap_items
from app.intelligence.roadmap_engine import build_personalized_roadmap
from app.intelligence.company_comparison import compare_job_descriptions

def test_extracts_bounded_skills_and_preserves_evidence():
    found = extract_skills("Build APIs with Python, React, and PostgreSQL. Use Git.")
    names = {item["name"] for item in found}
    assert {"Python", "React", "PostgreSQL", "Git"} <= names
    assert all(item["evidence"] for item in found)

def test_does_not_match_short_names_inside_other_words():
    names = {item["name"] for item in extract_skills("Google uses many algorithms.")}
    assert "Go" not in names
    assert "Java" not in names

def test_gap_explains_missing_partial_verified_and_unverified():
    reqs = [{"name": "Python", "mandatory": True}, {"name": "React", "mandatory": True}, {"name": "SQL", "mandatory": True}]
    result = analyze_gap(reqs, {"Python": "Advanced", "React": "Beginner"}, {"Python": [{"project": "portfolio", "verified": True}]})
    categories = {row["skill"]: row["category"] for row in result["items"]}
    assert categories == {"Python": "strong_match", "React": "partial_match", "SQL": "missing"}
    assert all(row["reason"] and "required proficiency" in row["reason"] for row in result["items"])

def test_unverified_evidence_does_not_claim_a_strong_match():
    result = analyze_gap([{"name": "Python", "mandatory": True}], {"Python": "Advanced"}, {"Python": [{"url": "https://example.invalid", "verified": False}]})
    assert result["items"][0]["category"] == "unverified"

def test_gap_presentation_uses_actual_job_frequency_and_explanations():
    result = analyze_gap([
        {"name": "Python", "mandatory": True},
        {"name": "SQL", "mandatory": False},
    ], {})
    result = enrich_gap_items(result, {"Python": 2, "SQL": 1}, 2)
    python, sql = result["items"]
    assert python["frequency_label"] == "2 JDs"
    assert python["priority"] == "High"
    assert sql["classification"] == "Preferred"
    assert sql["priority"] == "Moderate"
    assert sql["recommended_action"]

def test_roadmap_respects_prerequisite_order_and_time():
    result = build_personalized_roadmap("AI/ML Engineer", "Beginner", 3, 1, gap_skills=["Scikit-learn"])
    assert result["dependency_order"].index("Python") < result["dependency_order"].index("Scikit-learn")
    assert result["total_estimated_hours"] <= result["available_hours"]
    assert sum(task["estimated_hours"] for task in result["tasks"]) == result["total_estimated_hours"]
    assert all(task["phase_id"] in {phase["phase_id"] for phase in result["phases"]} for task in result["tasks"])

def test_roadmaps_are_role_and_level_specific_and_task_ids_stable():
    beginner = build_personalized_roadmap("Data Analyst", "Beginner", 6, 2)
    advanced = build_personalized_roadmap("Data Analyst", "Advanced", 6, 2)
    full_stack = build_personalized_roadmap("Full Stack Developer", "Beginner", 6, 2)
    assert beginner["dependency_order"] != full_stack["dependency_order"]
    assert {task["id"] for task in beginner["tasks"]} != {task["id"] for task in advanced["tasks"]}
    regenerated = build_personalized_roadmap("Data Analyst", "Beginner", 9, 3)
    assert {task["id"] for task in beginner["tasks"]} == {task["id"] for task in regenerated["tasks"]}

def test_roadmap_rejects_unsupported_duration():
    try:
        build_personalized_roadmap("Python Developer", "Beginner", 4, 2)
        assert False, "expected unsupported duration to fail"
    except ValueError:
        pass

def test_company_comparison_returns_frontend_matrix_schema():
    result = compare_job_descriptions([
        {"id": "a", "company": "North", "job_title": "Analyst", "experience_level": "Entry",
         "extracted_requirements": {"mandatory_technical_skills": ["Python", "SQL"], "preferred_technical_skills": ["AWS"], "education_requirements": ["Bachelor's"], "experience_requirements": "0-2 years"}},
        {"id": "b", "company": "South", "job_title": "Data Associate",
         "extracted_requirements": {"mandatory_technical_skills": ["Python", "Pandas"], "tools_and_platforms": ["Docker"]}},
    ], {"Python": "Advanced"}, {"Python": ["student-submitted project"]})
    assert result["common_skills"] == ["Python"]
    assert {"companies", "matrix", "company_unique_skills"} <= result.keys()
    assert result["companies"][0]["experience_requirements"] == "0-2 years"
    python_row = next(row for row in result["matrix"] if row["skill"] == "Python")
    assert python_row["company_statuses"] == {"a": "Mandatory", "b": "Mandatory"}
    assert python_row["student_status"] == "Not yet verified"

def test_comparison_requires_multiple_job_descriptions():
    try:
        compare_job_descriptions([], {})
        assert False, "expected minimum comparison count to be enforced"
    except ValueError:
        pass
