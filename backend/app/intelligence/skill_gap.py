LEVEL = {"beginner": 1, "intermediate": 2, "advanced": 3, "expert": 4}

def enrich_gap_items(result: dict, frequencies: dict[str, int], job_count: int) -> dict:
    bases = {"missing": 90, "partial_match": 75, "unverified": 60, "strong_match": 10}
    next_actions = {
        "missing": "Start with the prerequisite learning phase, then demonstrate this skill in a focused project.",
        "partial_match": "Practice to the required proficiency and add a project example that demonstrates the missing depth.",
        "unverified": "Add a concrete project or learning milestone that demonstrates this skill; the current declaration is not verified.",
        "strong_match": "Keep the evidence current and use this strength in a role-aligned project.",
    }
    ranks = {"High": 1, "Moderate": 2, "Low": 3, "Ready": 4}
    for item in result["items"]:
        category = item["category"]
        frequency = max(0, frequencies.get(item["skill"], 0))
        ratio = frequency / max(1, job_count)
        mandatory_multiplier = 1.0 if item.get("mandatory", True) else 0.75
        score = round(bases[category] * (0.7 + 0.3 * ratio) * mandatory_multiplier)
        priority = "Ready" if category == "strong_match" else "High" if score >= 70 else "Moderate" if score >= 45 else "Low"
        evidence = item.get("evidence") or []
        if not isinstance(evidence, list):
            evidence = [evidence]
        item.update({
            "frequency": frequency,
            "frequency_label": f"{frequency} {'JD' if frequency == 1 else 'JDs'}",
            "classification": "Mandatory" if item.get("mandatory", True) else "Preferred",
            "current_proficiency": item.get("declaredProficiency") or "Not declared",
            "verification_status": "Verified evidence" if item.get("verifiedEvidence") else "Evidence linked, not verified" if evidence else "No evidence linked",
            "priority_score": score,
            "priority": priority,
            "priority_rank": ranks[priority],
            "recommended_action": next_actions[category],
        })
    result["methodology"] = (
        "Readiness per requirement: 70% declared proficiency relative to target (capped at 100%) "
        "plus 30% backend-verified evidence, averaged across requirements. Priority starts at 90 for missing, "
        "75 for partial, 60 for unverified, and 10 for strong matches; it is adjusted by JD frequency "
        "(70% base plus 30% frequency share) and a 0.75 preferred-requirement multiplier. "
        "Scores of 70+ are High, 45–69 Moderate, below 45 Low; verified strong matches are Ready. "
        "Readiness is not employment probability."
    )
    return result

def analyze_gap(requirements: list[dict], student_skills: dict, evidence: dict | None = None) -> dict:
    evidence = evidence or {}
    result = []
    for req in requirements:
        name = req.get("name") or req.get("skill") or ""
        declared = student_skills.get(name)
        required = req.get("requiredProficiency", "intermediate")
        proof = evidence.get(name, [])
        proof = proof if isinstance(proof, list) else [proof]
        verified = any(isinstance(item, dict) and item.get("verified") is True for item in proof)
        level = LEVEL.get(str(declared or "").lower(), 0)
        target = LEVEL.get(str(required).lower(), 2)
        if not declared:
            category, priority = "missing", "high" if req.get("mandatory", True) else "medium"
        elif level < target:
            category, priority = "partial_match", "high" if req.get("mandatory", True) else "medium"
        elif verified:
            category, priority = "strong_match", "low"
        else:
            category, priority = "unverified", "medium"
        result.append({"skill": name, "category": category, "requiredProficiency": required,
          "declaredProficiency": declared, "evidence": proof, "verifiedEvidence": verified, "priority": priority,
          "mandatory": bool(req.get("mandatory", True)),
          "reason": f"{name} is {'explicitly required' if req.get('mandatory', True) else 'preferred'}; required proficiency is {required}, recorded level is {declared or 'none'}, and evidence items: {len(proof)}."})
    score = round(100 * sum(0.7 * min(1, LEVEL.get(str(row["declaredProficiency"] or "").lower(), 0) / max(1, LEVEL.get(str(row["requiredProficiency"]).lower(), 2))) + 0.3 * row["verifiedEvidence"] for row in result) / len(result)) if result else 0
    return {"items": result, "readinessEstimate": score, "methodology": "Per requirement: 70% declared proficiency relative to target proficiency (capped at 100%) and 30% linked evidence; averaged across selected requirements. This estimate is not an employment probability."}
