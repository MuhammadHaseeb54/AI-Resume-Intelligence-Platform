from typing import Optional
from app.ai_engine.embeddings import compute_similarity
from app.ai_engine.parser import (
    expand_with_implied_skills,
    normalize_skill,
    parse_jd_structured,
    parse_resume_structured,
    skill_in_text,
)

DEFAULT_RUBRIC_WEIGHTS = {
    "required_skills": 0.40,
    "experience": 0.25,
    "project_relevance": 0.15,
    "education": 0.10,
    "preferred_skills": 0.10,
}

SENIORITY_ORDER = {
    "fresher": 0,
    "intern": 1,
    "junior": 2,
    "mid": 3,
    "senior": 4,
}


def _score_education(cand_education: list, edu_requirement: str) -> tuple:
    if not edu_requirement:
        # Unspecified in JD -> check if resume mentions relevant degree cleanly
        if cand_education:
            return 85.0, f"Education listed ({cand_education[0][:70]}); no mandatory degree specified in JD."
        return 60.0, "No degree listed on resume and no mandatory degree specified in JD."

    if not cand_education:
        return 25.0, f"Job specifies {edu_requirement}, but formal education could not be verified on resume."

    cand_text = " ".join(cand_education).lower()
    req_lower = edu_requirement.lower()

    has_phd = bool(re_search_edu(r"\b(?:ph\.?d|doctorate)\b", cand_text))
    has_masters = has_phd or bool(re_search_edu(r"\b(?:master|m\.?s\.?|m\.?tech|mba)\b", cand_text))
    has_bachelors = has_masters or bool(re_search_edu(r"\b(?:bachelor|b\.?s\.?|b\.?tech|b\.?e\.?|university|college|artificial intelligence|computer science)\b", cand_text))

    if "phd" in req_lower or "doctorate" in req_lower:
        if has_phd:
            return 100.0, f"Meets doctoral requirement ({cand_education[0][:65]})."
        return 45.0, f"JD requires {edu_requirement}; resume shows {cand_education[0][:65]}."
    if "master" in req_lower:
        if has_masters:
            return 100.0, f"Meets Master's requirement ({cand_education[0][:65]})."
        return 65.0 if has_bachelors else 30.0, f"JD prefers {edu_requirement}; resume shows {cand_education[0][:65]}."

    if has_bachelors:
        return 100.0, f"Meets degree requirement ({cand_education[0][:65]})."
    return 50.0, f"Education listed ({cand_education[0][:65]}); verify equivalence against {edu_requirement}."


def re_search_edu(pattern: str, text: str) -> bool:
    import re
    return bool(re.search(pattern, text))


def _score_experience_and_seniority(
    cand_years: int,
    cand_tier: str,
    intern_months: int,
    has_projects: bool,
    min_req_years: int,
    required_level: str,
    fresher_friendly: bool,
    date_uncertainty: bool,
    uncertainty_reason: Optional[str],
) -> tuple:
    if fresher_friendly and min_req_years <= 1:
        if cand_years >= 1:
            score = 100.0
            note = f"Exceeds entry-level threshold ({cand_years} yr professional experience for {required_level} role)."
        elif intern_months > 0 and has_projects:
            score = 92.0
            note = f"Strong entry-level profile: Fresher/Intern with {intern_months} months internship + practical projects for fresher-friendly role."
        elif intern_months > 0 or has_projects:
            score = 84.0
            note = "Fresher with hands-on academic/internship experience matching fresher-friendly criteria."
        else:
            score = 65.0
            note = "Fresher profile; job welcomes fresh graduates though hands-on projects/internships are limited."
    elif min_req_years > 0:
        if cand_years >= min_req_years:
            score = 100.0
            note = f"Meets or exceeds minimum experience ({cand_years} yrs vs {min_req_years}+ yrs required)."
        elif cand_years >= min_req_years * 0.75:
            score = 82.0
            note = f"Near required experience ({cand_years} yrs vs {min_req_years}+ yrs required)."
        elif cand_years > 0:
            score = round(max(25.0, (cand_years / min_req_years) * 85.0), 2)
            note = f"Experience gap: {cand_years} yr(s) detected vs {min_req_years}+ yrs required."
        else:
            # Candidate is Fresher/Intern applying to multi-year experienced role
            if min_req_years >= 4 or required_level == "senior":
                score = 18.0
                note = f"Significant seniority gap: {cand_tier.title()} profile vs {min_req_years}+ yrs Senior requirement."
            else:
                score = 38.0 if (intern_months > 0 or has_projects) else 22.0
                note = f"Experience gap: {cand_tier.title()} (0 full-time yrs) vs {min_req_years}+ yrs required."
    else:
        # No explicit years specified, evaluate by inferred level
        req_rank = SENIORITY_ORDER.get(required_level, 1)
        cand_rank = SENIORITY_ORDER.get(cand_tier, 0)
        if req_rank >= 4 and cand_rank <= 1:
            score = 22.0
            note = f"Senior role mismatch: Resume reflects {cand_tier} level without senior employment history."
        elif cand_rank >= req_rank:
            score = 92.0 if cand_years > 0 else 82.0
            note = f"Seniority aligned ({cand_tier.title()} fits {required_level.title()} role)."
        else:
            score = 60.0 if (intern_months > 0 or has_projects) else 40.0
            note = f"Partial seniority fit ({cand_tier.title()} for {required_level.title()} role)."

    if date_uncertainty and uncertainty_reason and cand_years == 0:
        note += f" Note: {uncertainty_reason}"

    return round(score, 2), note


def score_candidate_detailed(
    resume_text,
    jd_text,
    skills_found=None,
    required_skills=None,
    experience=0,
    job_title: str = "",
    preferred_skills=None,
    required_experience: int = 0,
    experience_level: str = "any",
    education_requirement: Optional[str] = None,
    weights: Optional[dict] = None,
):
    resume_str = (resume_text or "").strip()
    jd_str = (jd_text or "").strip()

    if not resume_str or not jd_str:
        return {
            "final_score": 0.0,
            "semantic_score": 0.0,
            "skill_score": 0.0,
            "experience_score": 0.0,
            "project_relevance_score": 0.0,
            "education_score": 0.0,
            "preferred_skill_score": 0.0,
            "matched_skills": [],
            "missing_skills": [normalize_skill(s) for s in (required_skills or []) if s and str(s).strip()],
            "demonstrated_skills": [],
            "mentioned_skills": [],
            "preferred_matched": [],
            "preferred_missing": [],
            "extra_skills": [],
            "experience_comparison": "Cannot verify experience because resume or job description text is empty.",
            "education_comparison": "Cannot verify education because resume or job description text is empty.",
            "project_evidence": [],
            "confidence_level": "Limited",
            "confidence_notes": "Empty or unreadable resume or job description.",
            "weights_used": weights or DEFAULT_RUBRIC_WEIGHTS,
            "resume_profile": {},
            "jd_profile": {},
        }

    # 1. Structured parsing of both Resume and Job Description
    res_prof = parse_resume_structured(resume_str)
    jd_prof = parse_jd_structured(
        title=job_title,
        description=jd_str,
        explicit_required_skills=required_skills,
        explicit_preferred_skills=preferred_skills,
        explicit_required_exp=required_experience,
        explicit_experience_level=experience_level,
        explicit_education=education_requirement,
    )

    # 2. Semantic Relevance (0-100)
    raw_similarity = compute_similarity(resume_str, f"{job_title}\n{jd_str}".strip())
    semantic_score = round(min(max(raw_similarity * 100, 0.0), 100.0), 2)

    # 3. Context-Aware Required & Preferred Skill Matching
    stored_norm = [normalize_skill(s) for s in (skills_found or []) if s and str(s).strip()]
    base_found = set(res_prof["skills"]) | set(stored_norm)
    expanded_found = expand_with_implied_skills(base_found)
    demo_set = expand_with_implied_skills(set(res_prof["demonstrated_skills"]))

    req_list = jd_prof["required_skills"]
    pref_list = jd_prof["preferred_skills"]

    matched = []
    missing = []
    demonstrated_matched = []
    mentioned_matched = []
    credit_sum = 0.0
    resume_lower = resume_str.lower()

    for req in req_list:
        if req in demo_set:
            matched.append(req)
            demonstrated_matched.append(req)
            credit_sum += 1.0
        elif req in expanded_found or skill_in_text(req, resume_lower):
            matched.append(req)
            mentioned_matched.append(req)
            # Mentioned-only skills get slightly less credit (0.85) than project/work-demonstrated skills (1.0)
            credit_sum += 0.85
        else:
            missing.append(req)

    if req_list:
        req_skill_score = round((credit_sum / len(req_list)) * 100.0, 2)
    else:
        req_skill_score = semantic_score

    pref_matched = [p for p in pref_list if (p in expanded_found or skill_in_text(p, resume_lower))]
    pref_missing = [p for p in pref_list if p not in pref_matched]
    if pref_list:
        pref_skill_score = round((len(pref_matched) / len(pref_list)) * 100.0, 2)
    else:
        pref_skill_score = None  # Omitted in JD -> normalize weights

    req_set = set(req_list) | set(pref_list)
    extra_skills = [s for s in sorted(base_found) if s not in req_set]

    # 4. Experience & Seniority Evaluation (no double counting, honors fresher-friendly jobs)
    cand_years = res_prof["years_experience"]
    if experience and experience > 0 and not res_prof["academic_projects"] and not res_prof["education"]:
        cand_years = max(cand_years, int(experience))

    has_projects = bool(res_prof["academic_projects"] or res_prof["work_experience"])
    raw_exp_score, exp_note = _score_experience_and_seniority(
        cand_years=cand_years,
        cand_tier=res_prof["seniority_tier"],
        intern_months=res_prof["internship_months"],
        has_projects=has_projects,
        min_req_years=jd_prof["min_experience_years"],
        required_level=jd_prof["required_level"],
        fresher_friendly=jd_prof["fresher_friendly"],
        date_uncertainty=res_prof["date_uncertainty"],
        uncertainty_reason=res_prof["uncertainty_reason"],
    )

    # 5. Project Relevance Score (0-100)
    project_pool = res_prof["academic_projects"] + res_prof["work_experience"] + res_prof["internships"]
    if project_pool:
        proj_text = "\n".join(project_pool)
        proj_sim = compute_similarity(proj_text, f"{job_title}\n{jd_str}".strip())
        proj_skills = set(res_prof["demonstrated_skills"])
        proj_skill_ratio = len(set(req_list) & expand_with_implied_skills(proj_skills)) / max(len(req_list), 1) if req_list else proj_sim
        project_relevance_score = round(min(100.0, (0.55 * proj_skill_ratio * 100.0) + (0.45 * min(proj_sim * 100.0, 100.0))), 2)
        matched_project_lines = [
            ln for ln in (res_prof["academic_projects"] + res_prof["work_experience"])
            if any(skill_in_text(sk, ln.lower()) for sk in matched)
        ][:4]
        if not matched_project_lines:
            matched_project_lines = project_pool[:2]
    else:
        # Brief unstructured resume fallback uses semantic score conservatively
        project_relevance_score = round(semantic_score * 0.70, 2)
        matched_project_lines = []

    # 6. Education & Certifications Score (0-100)
    raw_edu_score, edu_note = _score_education(res_prof["education"], jd_prof["education_requirement"])
    edu_applicable = bool(jd_prof["education_requirement"] or res_prof["education"])

    # 7. Domain Relevance Guardrail: Prevent unrelated resumes (e.g. Pastry Chef) from getting high scores from years/education alone
    domain_signal = max(req_skill_score / 100.0, semantic_score / 100.0)
    if domain_signal < 0.20:
        scale = max(domain_signal * 2.0, 0.10)
        experience_score = round(raw_exp_score * scale, 2)
        project_relevance_score = round(project_relevance_score * scale, 2)
        education_score = round(raw_edu_score * max(scale, 0.20), 2)
        exp_note = f"{exp_note} (Scaled down due to minimal domain/skill overlap with role.)"
    else:
        experience_score = raw_exp_score
        education_score = raw_edu_score

    # 8. Configurable & Normalized 5-Axis Rubric
    base_weights = dict(weights or DEFAULT_RUBRIC_WEIGHTS)
    active_weights = {
        "required_skills": base_weights["required_skills"],
        "experience": base_weights["experience"],
        "project_relevance": base_weights["project_relevance"],
        "education": base_weights["education"] if edu_applicable else 0.0,
        "preferred_skills": base_weights["preferred_skills"] if pref_skill_score is not None else 0.0,
    }
    w_sum = sum(active_weights.values()) or 1.0
    norm_weights = {k: round(v / w_sum, 4) for k, v in active_weights.items()}

    final_score = (
        norm_weights["required_skills"] * req_skill_score
        + norm_weights["experience"] * experience_score
        + norm_weights["project_relevance"] * project_relevance_score
        + norm_weights["education"] * education_score
        + norm_weights["preferred_skills"] * (pref_skill_score or 0.0)
    )
    final_score = round(min(max(final_score, 0.0), 100.0), 2)

    # Hard Cap Guardrail: do not assign >= 75 Strong Match if majority of core required skills are missing or senior role mismatch is severe
    if req_list and (len(matched) / len(req_list)) < 0.50:
        final_score = min(final_score, 62.0)
    if jd_prof["required_level"] == "senior" and jd_prof["min_experience_years"] >= 4 and res_prof["seniority_tier"] in ("fresher", "intern"):
        final_score = min(final_score, 64.0)

    # 9. Evidence Confidence
    evidence_signals = 0
    if len(resume_str) >= 250:
        evidence_signals += 1
    if res_prof["work_experience"] or res_prof["academic_projects"]:
        evidence_signals += 1
    if not res_prof["date_uncertainty"]:
        evidence_signals += 1
    if req_list:
        evidence_signals += 1

    if evidence_signals >= 4:
        confidence_level = "High"
        confidence_notes = "Rich structured evidence parsed across resume sections, skills, dates, and job criteria."
    elif evidence_signals >= 2:
        confidence_level = "Moderate"
        confidence_notes = (
            res_prof["uncertainty_reason"]
            if res_prof["date_uncertainty"] and res_prof["uncertainty_reason"]
            else "Partial structured sections found; verify unstated details during interview."
        )
    else:
        confidence_level = "Limited"
        confidence_notes = "Sparse or unstructured resume/job details; score is based primarily on available keywords."

    return {
        "final_score": final_score,
        "semantic_score": semantic_score,
        "skill_score": req_skill_score,
        "experience_score": experience_score,
        "project_relevance_score": project_relevance_score,
        "education_score": round(education_score, 2),
        "preferred_skill_score": round(pref_skill_score, 2) if pref_skill_score is not None else 0.0,
        "matched_skills": matched,
        "missing_skills": missing,
        "demonstrated_skills": demonstrated_matched,
        "mentioned_skills": mentioned_matched,
        "preferred_matched": pref_matched,
        "preferred_missing": pref_missing,
        "extra_skills": extra_skills,
        "experience_comparison": exp_note,
        "education_comparison": edu_note,
        "project_evidence": matched_project_lines,
        "confidence_level": confidence_level,
        "confidence_notes": confidence_notes,
        "weights_used": norm_weights,
        "resume_profile": res_prof,
        "jd_profile": jd_prof,
    }


def score_candidate(resume_text, jd_text, skills_found, required_skills, experience):
    details = score_candidate_detailed(
        resume_text, jd_text, skills_found, required_skills, experience
    )
    return details["final_score"]
