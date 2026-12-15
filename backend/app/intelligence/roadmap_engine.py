import json
import math
import re
from pathlib import Path

from app.intelligence.skill_gap import LEVEL
from app.nlp.skill_extractor import TAXONOMY

CURRICULA = json.loads((Path(__file__).parents[1] / "data" / "roadmap_curricula.json").read_text(encoding="utf-8"))


def _slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def _proficiency(value) -> int:
    return LEVEL.get(str(value or "").strip().lower(), 0)


def _ordered_skills(target_role: str, existing_skills: dict, gap_skills: list[str], requirements: list[str]) -> list[str]:
    role_skills = CURRICULA["roles"].get(target_role, [])
    gap_set = set(gap_skills)
    goals = [skill for skill in role_skills if _proficiency(existing_skills.get(skill)) < 2 or skill in gap_set]
    for skill in [*requirements, *gap_skills]:
        if skill and skill not in goals and (_proficiency(existing_skills.get(skill)) < 2 or skill in gap_set):
            goals.append(skill)

    ordered, visiting = [], set()

    def visit(skill):
        if skill in ordered or skill in visiting:
            return
        visiting.add(skill)
        for prerequisite in TAXONOMY.get(skill, {}).get("prerequisites", []):
            if _proficiency(existing_skills.get(prerequisite)) < 2:
                visit(prerequisite)
        visiting.remove(skill)
        ordered.append(skill)

    for skill in goals:
        visit(skill)
    return ordered


def _lessons_for(skill: str, proficiency: int, current_level: str) -> list[dict]:
    lessons = CURRICULA["skills"].get(skill)
    if not lessons:
        details = TAXONOMY.get(skill, {})
        if not details:
            return [{
                "id": "focused-practice",
                "title": f"Focused practice: {skill}",
                "topics": [f"Core concepts and role-specific use of {skill}"],
                "hours": 6,
                "exercise": f"Complete a small target-role exercise using {skill}; document the assumptions and result.",
                "criteria": f"A reviewer can reproduce the result and see where {skill} was applied.",
            }]
        lessons = [{
            "id": "foundation",
            "title": f"Foundations of {skill}",
            "topics": [details.get("description", skill)],
            "hours": 8,
            "exercise": f"Apply {skill} to one concrete task from the {current_level} level of study.",
            "criteria": f"Explain the approach and demonstrate a working result using {skill}.",
        }]

    # Keep the more advanced modules for students who already have the foundations.
    if proficiency >= 3:
        return lessons[-1:]
    if proficiency == 2 and len(lessons) > 1:
        return lessons[1:]
    return lessons


def build_personalized_roadmap(
    target_role: str,
    current_level: str,
    months: int,
    hours_per_day: float,
    existing_skills: dict | None = None,
    gap_skills: list[str] | None = None,
    requirements: list[str] | None = None,
    duration_label: str | None = None,
    hours_label: str | None = None,
) -> dict:
    if months not in (3, 6, 9, 12):
        raise ValueError("Choose a 3, 6, 9, or 12 month plan.")
    if hours_per_day <= 0 or hours_per_day > 8:
        raise ValueError("Daily study time must be between 0 and 8 hours.")

    existing_skills = existing_skills or {}
    gap_skills = list(dict.fromkeys(gap_skills or []))
    requirements = list(dict.fromkeys(requirements or []))
    profile_level = _proficiency(current_level)
    skills = _ordered_skills(target_role, existing_skills, gap_skills, requirements)
    if not skills:
        # An assessed role with no recorded gaps still benefits from one integration project.
        skills = [skill for skill in CURRICULA["roles"].get(target_role, []) if _proficiency(existing_skills.get(skill)) >= 2][:4]

    phase_specs = []
    for skill in skills:
        proficiency = max(_proficiency(existing_skills.get(skill)), profile_level)
        selected_lessons = _lessons_for(skill, proficiency, current_level)
        if proficiency == 0:
            level_name = "Foundations"
        elif proficiency == 1:
            level_name = "Beginner practice"
        elif proficiency == 2:
            level_name = "Intermediate application"
        else:
            level_name = "Advanced portfolio application"
        phase_specs.append((skill, level_name, selected_lessons))

    lesson_specs = []
    for skill, level_name, lessons in phase_specs:
        for lesson in lessons:
            lesson_specs.append({
                "id": f"{_slug(skill)}-{lesson['id']}",
                "skill": skill,
                "title": lesson["title"],
                "topics": lesson["topics"],
                "base_hours": float(lesson["hours"]),
                "practical_exercise": lesson["exercise"],
                "completion_criteria": lesson["criteria"],
            })

    if skills:
        lesson_specs.append({
            "id": f"capstone-{_slug(target_role or 'career-track')}",
            "skill": "Integration project",
            "title": f"Role-aligned portfolio project for {target_role or 'your target role'}",
            "topics": list(dict.fromkeys(skills)),
            "base_hours": 12.0 if profile_level < 3 else 8.0,
            "practical_exercise": f"Build a scoped project that demonstrates at least two of these capabilities: {', '.join(skills[:6])}.",
            "completion_criteria": "The project runs, has a README, includes tests or validation, and explains design choices and limitations.",
        })

    available_hours = round(months * 4.33 * hours_per_day * 7, 1)
    requested_hours = sum(item["base_hours"] for item in lesson_specs)
    planned_hours = min(available_hours, requested_hours)
    scale = planned_hours / requested_hours if requested_hours else 1.0
    # Round to tenths while making the final task absorb rounding drift.
    remaining = planned_hours
    for index, lesson in enumerate(lesson_specs):
        value = round(lesson["base_hours"] * scale, 1)
        if index == len(lesson_specs) - 1:
            value = round(remaining, 1)
        lesson["estimated_hours"] = max(0.1, value)
        remaining = round(remaining - lesson["estimated_hours"], 1)

    phases, tasks = [], []
    total_task_hours = sum(item["estimated_hours"] for item in lesson_specs)
    cumulative = 0.0
    for phase_index, (skill, level_name, _) in enumerate(phase_specs):
        phase_id = f"{_slug(skill)}-phase"
        phase_tasks = [item for item in lesson_specs if item["skill"] == skill]
        phase_hours = round(sum(item["estimated_hours"] for item in phase_tasks), 1)
        phases.append({
            "phase_id": phase_id,
            "phase_label": f"PHASE {phase_index + 1} / {len(phase_specs)}",
            "title": f"{skill}: {level_name}",
            "skills_covered": [skill],
            "estimated_hours": phase_hours,
            "project_milestone": None,
        })
        for lesson in phase_tasks:
            cumulative += lesson["estimated_hours"]
            due_month = max(1, min(months, math.ceil(cumulative / max(total_task_hours, 0.1) * months)))
            tasks.append({
                "id": lesson["id"],
                "phase_id": phase_id,
                "month": due_month,
                "title": lesson["title"],
                "estimated_hours": lesson["estimated_hours"],
                "topics": lesson["topics"],
                "practical_exercise": lesson["practical_exercise"],
                "completion_criteria": lesson["completion_criteria"],
                "resources": [],
                "done": False,
            })

    if lesson_specs and skills:
        capstone_phase_id = f"capstone-{_slug(target_role or 'career-track')}-phase"
        phases.append({
            "phase_id": capstone_phase_id,
            "phase_label": f"PHASE {len(phases) + 1} / {len(phases) + 1}",
            "title": "Capstone and interview preparation",
            "skills_covered": list(skills),
            "estimated_hours": next(item["estimated_hours"] for item in lesson_specs if item["id"].startswith("capstone-")),
            "project_milestone": "Publish and explain a tested project that demonstrates the learning track.",
        })
        lesson = next(item for item in lesson_specs if item["id"].startswith("capstone-"))
        tasks.append({
            "id": lesson["id"],
            "phase_id": capstone_phase_id,
            "month": months,
            "title": lesson["title"],
            "estimated_hours": lesson["estimated_hours"],
            "topics": lesson["topics"],
            "practical_exercise": lesson["practical_exercise"],
            "completion_criteria": lesson["completion_criteria"],
            "resources": [],
            "done": False,
        })
        phases[-1]["phase_label"] = f"PHASE {len(phases)} / {len(phases)}"

    weekly_hours = round(hours_per_day * 7, 1)
    return {
        "target_role": target_role,
        "current_level": current_level,
        "duration": duration_label or f"{months} months",
        "durationMonths": months,
        "hours_per_day": hours_label or f"{hours_per_day:g} hours / day",
        "weekly_study_hours": weekly_hours,
        "available_hours": available_hours,
        "total_estimated_hours": round(sum(item["estimated_hours"] for item in lesson_specs), 1),
        "schedule_note": "Estimated learning effort is scheduled within the selected time window and does not exceed the available study-hour budget.",
        "dependency_order": skills,
        "phases": phases,
        "tasks": tasks,
        "completionProgress": 0,
    }
