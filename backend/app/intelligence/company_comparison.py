from app.intelligence.skill_gap import analyze_gap


def _names(values) -> list[str]:
    result = []
    for value in values or []:
        name = value.get("name", "") if isinstance(value, dict) else str(value)
        if name and name not in result:
            result.append(name)
    return result


def compare_job_descriptions(job_descriptions: list[dict], existing_skills: dict, evidence: dict | None = None) -> dict:
    if len(job_descriptions) < 2:
        raise ValueError("Select at least two saved job descriptions to compare.")
    if len(job_descriptions) > 10:
        raise ValueError("Compare up to 10 saved job descriptions at a time.")

    companies = []
    requirements_by_id = {}
    student_status = {}
    skill_companies: dict[str, set[str]] = {}

    for index, jd in enumerate(job_descriptions):
        req = jd.get("extracted_requirements") or {}
        mandatory = _names(req.get("mandatory_technical_skills"))
        preferred = _names(req.get("preferred_technical_skills"))
        categories = (
            "programming_languages",
            "frameworks_and_libraries",
            "tools_and_platforms",
            "databases",
            "soft_skills",
            "certifications",
        )
        categorized = [name for key in categories for name in _names(req.get(key))]
        mandatory = list(dict.fromkeys([*mandatory, *categorized]))
        preferred = [name for name in preferred if name not in mandatory]
        jd_id = str(jd.get("id") or f"company-{index + 1}")
        company = str(jd.get("company") or f"Company {index + 1}")
        job_title = str(jd.get("job_title") or jd.get("title") or "")
        label = f"{company} — {job_title}" if job_title else company
        # Keep table keys unique if students saved several jobs from the same company.
        key = jd_id if jd_id else f"company-{index + 1}"
        companies.append({
            "id": key,
            "label": label,
            "experience_requirements": str(req.get("experience_requirements") or jd.get("experience_level") or "Not specified"),
            "education_requirements": _names(req.get("education_requirements")),
            "tools_and_platforms": list(dict.fromkeys(_names(req.get("tools_and_platforms")) + _names(req.get("databases")))),
        })
        requirements_by_id[key] = {"mandatory": set(mandatory), "preferred": set(preferred)}
        for skill in set(mandatory + preferred):
            skill_companies.setdefault(skill, set()).add(key)

        gap_requirements = [{"name": name, "mandatory": name in requirements_by_id[key]["mandatory"]} for name in mandatory + preferred]
        # Client-declared URLs/projects are evidence for review, not trusted verification.
        unverified = {
            item["name"]: [{"source": "Student-submitted evidence", "verified": False}]
            for item in gap_requirements
            if evidence and evidence.get(item["name"])
        }
        gap = analyze_gap(gap_requirements, existing_skills, unverified)
        for item in gap["items"]:
            label_map = {
                "strong_match": "Strongly matched",
                "partial_match": "Partially matched",
                "missing": "Missing",
                "unverified": "Not yet verified",
            }
            student_status.setdefault(item["skill"], label_map[item["category"]])

    all_skills = sorted(skill_companies, key=str.casefold)
    matrix = []
    for skill in all_skills:
        statuses = {}
        for company in companies:
            req = requirements_by_id[company["id"]]
            statuses[company["id"]] = (
                "Mandatory" if skill in req["mandatory"]
                else "Preferred" if skill in req["preferred"]
                else "Not Listed"
            )
        matrix.append({
            "skill": skill,
            "company_statuses": statuses,
            "student_status": student_status.get(skill, "Missing"),
        })

    common = [skill for skill, company_ids in skill_companies.items() if len(company_ids) > 1]
    unique = {
        company["label"]: [
            skill for skill, company_ids in skill_companies.items()
            if company["id"] in company_ids and len(company_ids) == 1
        ]
        for company in companies
    }
    return {
        "common_skills": sorted(common, key=str.casefold),
        "company_unique_skills": unique,
        "companies": companies,
        "matrix": matrix,
    }
