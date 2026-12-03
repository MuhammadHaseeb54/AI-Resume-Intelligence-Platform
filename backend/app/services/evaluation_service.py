from app.ai_engine.scorer import score_candidate_detailed
from app.ai_engine.explainability import generate_explanation
from app.ai_engine.interview_generator import generate_questions


def get_relation_level(score: float, matched_count: int = 0, req_count: int = 0, experience_score: float = 100.0) -> str:
    req_ratio = (matched_count / req_count) if req_count > 0 else 1.0
    if score >= 75 and req_ratio >= 0.5 and experience_score >= 40:
        return "Strong Match"
    if score >= 50:
        return "Moderate Match"
    return "Low Match"


def build_assessment_points(details: dict):
    strengths = []
    improvements = []
    recommendations = []

    matched = details["matched_skills"]
    missing = details["missing_skills"]
    demo = details.get("demonstrated_skills", [])
    mentioned = details.get("mentioned_skills", [])
    pref_matched = details.get("preferred_matched", [])
    pref_missing = details.get("preferred_missing", [])

    if demo:
        strengths.append(f"Hands-on experience demonstrated in {', '.join(demo[:5])}.")
    elif matched:
        strengths.append(f"Matches {len(matched)} core required skills ({', '.join(matched[:5])}).")

    if pref_matched:
        strengths.append(f"Bonus alignment with preferred skills: {', '.join(pref_matched[:4])}.")

    if details.get("project_evidence"):
        strengths.append(f"Relevant work/project evidence found ({len(details['project_evidence'])} key entries).")

    if details.get("experience_score", 0) >= 80:
        strengths.append(details.get("experience_comparison", "Experience level aligns cleanly with role expectations."))

    if missing:
        gap_str = ", ".join(missing[:5])
        improvements.append(f"Missing or unverified required skills: {gap_str}.")
        recommendations.append(
            f"Close primary skill gaps by building or highlighting hands-on work in: {gap_str}."
        )
    else:
        recommendations.append(
            "All required skills were detected. Highlight production metrics, deployment scale, and ownership."
        )

    if mentioned:
        improvements.append(
            f"Skills listed only in summary/skills without project proof: {', '.join(mentioned[:4])}."
        )
        recommendations.append(
            f"Add concrete bullet examples showing where you applied {', '.join(mentioned[:3])} in real work or projects."
        )

    if details.get("experience_score", 0) < 60:
        improvements.append(details.get("experience_comparison", "Experience gap relative to target seniority."))
        recommendations.append(
            "Clarify timeline dates clearly and emphasize transferable internships, engineering rigor, or role-level scope."
        )

    if pref_missing:
        recommendations.append(
            f"Consider strengthening nice-to-have skills ({', '.join(pref_missing[:3])}) for higher competitiveness."
        )

    if not strengths:
        strengths.append("Review technical requirements against target role to build relevant domain evidence.")

    return strengths, improvements, recommendations


def evaluate_candidate(
    resume_text,
    jd_text,
    skills_found=None,
    required_skills=None,
    experience=0,
    job_title: str = "",
    preferred_skills=None,
    required_experience: int = 0,
    experience_level: str = "any",
    education_requirement=None,
):
    details = score_candidate_detailed(
        resume_text=resume_text,
        jd_text=jd_text,
        skills_found=skills_found,
        required_skills=required_skills,
        experience=experience,
        job_title=job_title,
        preferred_skills=preferred_skills,
        required_experience=required_experience,
        experience_level=experience_level,
        education_requirement=education_requirement,
    )

    score = details["final_score"]
    matched = details["matched_skills"]
    missing = details["missing_skills"]
    req_total = len(matched) + len(missing)

    relation_level = get_relation_level(
        score,
        matched_count=len(matched),
        req_count=req_total,
        experience_score=details["experience_score"],
    )

    explanation = generate_explanation(
        score=score,
        matched_skills=matched,
        missing_skills=missing,
        demonstrated_skills=details.get("demonstrated_skills"),
        mentioned_skills=details.get("mentioned_skills"),
        experience_comparison=details.get("experience_comparison", ""),
        education_comparison=details.get("education_comparison", ""),
        confidence_level=details.get("confidence_level", "Moderate"),
    )

    questions = generate_questions(
        details.get("demonstrated_skills") or matched or list(skills_found or [])[:3],
        missing,
        project_evidence=details.get("project_evidence"),
    )

    strengths, improvements, recommendations = build_assessment_points(details)
    res_prof = details.get("resume_profile") or {}
    jd_prof = details.get("jd_profile") or {}

    return {
        "score": score,
        "relation_level": relation_level,
        "recommendation": relation_level,
        "confidence_level": details["confidence_level"],
        "confidence_notes": details["confidence_notes"],
        "breakdown": {
            "semantic_score": details["semantic_score"],
            "skill_score": details["skill_score"],
            "experience_score": details["experience_score"],
            "project_relevance_score": details["project_relevance_score"],
            "education_score": details["education_score"],
            "preferred_skill_score": details["preferred_skill_score"],
        },
        "weights_used": details["weights_used"],
        "matched_skills": matched,
        "missing_skills": missing,
        "demonstrated_skills": details["demonstrated_skills"],
        "mentioned_skills": details["mentioned_skills"],
        "preferred_matched": details["preferred_matched"],
        "preferred_missing": details["preferred_missing"],
        "extra_skills": details["extra_skills"],
        "experience_comparison": details["experience_comparison"],
        "education_comparison": details["education_comparison"],
        "project_evidence": details["project_evidence"],
        "strengths": strengths,
        "improvement_areas": improvements,
        "recommendations": recommendations,
        "explanation": explanation,
        "interview_questions": questions,
        "resume_summary": {
            "seniority_tier": res_prof.get("seniority_tier", "fresher"),
            "years_experience": res_prof.get("years_experience", 0),
            "internship_months": res_prof.get("internship_months", 0),
            "education": res_prof.get("education", []),
            "work_experience": res_prof.get("work_experience", []),
            "internships": res_prof.get("internships", []),
            "academic_projects": res_prof.get("academic_projects", []),
            "certifications": res_prof.get("certifications", []),
            "date_uncertainty": res_prof.get("date_uncertainty", False),
        },
        "jd_summary": {
            "required_level": jd_prof.get("required_level", "any"),
            "min_experience_years": jd_prof.get("min_experience_years", 0),
            "fresher_friendly": jd_prof.get("fresher_friendly", False),
            "education_requirement": jd_prof.get("education_requirement", ""),
            "responsibilities": jd_prof.get("responsibilities", []),
        },
    }
