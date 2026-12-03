import json
from collections import Counter
from datetime import datetime, timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user, require_recruiter, is_recruiter_role
from app.models.user import User
from app.models.candidate import Candidate
from app.models.resume import Resume
from app.models.job import Job
from app.models.evaluation import Evaluation
from app.models.application import JobApplication
from app.services.evaluation_service import evaluate_candidate
from app.services.evaluation_db_service import save_evaluation, get_all_evaluations
from app.ai_engine.parser import parse_skill_input

router = APIRouter(prefix="/evaluations", tags=["Evaluations"])


def _run_analysis_for_pair(r: Resume, j: Job) -> dict:
    req_skills = parse_skill_input(j.required_skills)
    pref_skills = parse_skill_input(j.preferred_skills)
    parsed_skills = parse_skill_input(r.parsed_skills)
    return evaluate_candidate(
        resume_text=r.raw_text or "",
        jd_text=j.description or "",
        skills_found=parsed_skills,
        required_skills=req_skills,
        experience=r.years_experience or 0,
        job_title=j.title or "",
        preferred_skills=pref_skills,
        required_experience=int(j.required_experience or 0),
        experience_level=j.experience_level or "any",
        education_requirement=j.education_requirement,
    )


@router.get("/history")
def evaluation_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_all_evaluations(db, user_id=current_user.id)


@router.get("/analytics")
def evaluation_analytics(
    job_id: Optional[int] = Query(None),
    days: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    candidates_own = db.query(Candidate).filter(Candidate.user_id == current_user.id).all()
    applicant_cands = (
        db.query(JobApplication.candidate_id)
        .join(Job, JobApplication.job_id == Job.id)
        .filter(Job.user_id == current_user.id)
        .all()
    )
    total_accessible_candidates = len({c.id for c in candidates_own} | {row[0] for row in applicant_cands})

    jobs = db.query(Job).filter(Job.user_id == current_user.id).all()
    eval_query = db.query(Evaluation).filter(Evaluation.user_id == current_user.id)
    if job_id is not None:
        eval_query = eval_query.filter(Evaluation.job_id == job_id)

    evals = eval_query.order_by(Evaluation.id.desc()).all()

    if days is not None and days > 0:
        cutoff = datetime.utcnow() - timedelta(days=days)
        filtered_evals = []
        for ev in evals:
            if not ev.created_at:
                filtered_evals.append(ev)
                continue
            try:
                if datetime.fromisoformat(ev.created_at) >= cutoff:
                    filtered_evals.append(ev)
            except Exception:
                filtered_evals.append(ev)
        evals = filtered_evals

    scores = [float(ev.score or 0) for ev in evals]
    avg_score = round(sum(scores) / len(scores), 1) if scores else 0.0
    highest_score = round(max(scores), 1) if scores else 0.0
    lowest_score = round(min(scores), 1) if scores else 0.0

    strong_count = sum(1 for s in scores if s >= 75)
    moderate_count = sum(1 for s in scores if 50 <= s < 75)
    low_count = sum(1 for s in scores if s < 50)

    matched_counter = Counter()
    missing_counter = Counter()
    semantic_scores = []
    skill_scores = []
    experience_scores = []
    project_scores = []
    education_scores = []
    recent_trend = []
    job_buckets = {}

    for ev in evals:
        c = db.query(Candidate).filter(Candidate.id == ev.candidate_id).first()
        j = db.query(Job).filter(Job.id == ev.job_id).first()
        r = db.query(Resume).filter(Resume.candidate_id == ev.candidate_id).first() if c else None

        analysis = None
        if ev.details_json:
            try:
                analysis = json.loads(ev.details_json)
            except Exception:
                analysis = None

        if analysis is None and c and j and r:
            analysis = _run_analysis_for_pair(r, j)

        if analysis:
            for sk in analysis.get("matched_skills", []):
                matched_counter[sk] += 1
            for sk in analysis.get("missing_skills", []):
                missing_counter[sk] += 1

            bd = analysis.get("breakdown", {})
            semantic_scores.append(bd.get("semantic_score", 0.0))
            skill_scores.append(bd.get("skill_score", 0.0))
            experience_scores.append(bd.get("experience_score", 0.0))
            project_scores.append(bd.get("project_relevance_score", 0.0))
            education_scores.append(bd.get("education_score", 0.0))

        j_key = ev.job_id
        if j_key not in job_buckets:
            job_buckets[j_key] = {
                "job_id": j_key,
                "job_title": j.title if j else f"Job #{j_key}",
                "scores": [],
                "strong": 0,
            }
        sc = float(ev.score or 0)
        job_buckets[j_key]["scores"].append(sc)
        if sc >= 75:
            job_buckets[j_key]["strong"] += 1

        if len(recent_trend) < 10:
            recent_trend.append({
                "id": ev.id,
                "candidate_name": c.full_name if c else f"Resume #{ev.candidate_id}",
                "job_title": j.title if j else f"Job #{ev.job_id}",
                "score": round(sc, 1),
                "created_at": ev.created_at,
            })

    job_stats = []
    for jb in job_buckets.values():
        scs = jb["scores"]
        job_stats.append({
            "job_id": jb["job_id"],
            "job_title": jb["job_title"],
            "evaluations_count": len(scs),
            "average_score": round(sum(scs) / len(scs), 1) if scs else 0.0,
            "top_score": round(max(scs), 1) if scs else 0.0,
            "strong_matches": jb["strong"],
        })
    job_stats.sort(key=lambda x: x["evaluations_count"], reverse=True)

    return {
        "total_resumes": total_accessible_candidates,
        "total_jobs": len(jobs),
        "total_evaluations": len(evals),
        "average_score": avg_score,
        "highest_score": highest_score,
        "lowest_score": lowest_score,
        "score_distribution": {
            "strong": strong_count,
            "moderate": moderate_count,
            "low": low_count,
        },
        "average_breakdown": {
            "semantic_score": round(sum(semantic_scores) / len(semantic_scores), 1) if semantic_scores else 0.0,
            "skill_score": round(sum(skill_scores) / len(skill_scores), 1) if skill_scores else 0.0,
            "experience_score": round(sum(experience_scores) / len(experience_scores), 1) if experience_scores else 0.0,
            "project_relevance_score": round(sum(project_scores) / len(project_scores), 1) if project_scores else 0.0,
            "education_score": round(sum(education_scores) / len(education_scores), 1) if education_scores else 0.0,
        },
        "top_matched_skills": [{"skill": k, "count": v} for k, v in matched_counter.most_common(8)],
        "top_missing_skills": [{"skill": k, "count": v} for k, v in missing_counter.most_common(8)],
        "recent_trend": list(reversed(recent_trend)),
        "job_stats": job_stats,
        "jobs_filter_options": [{"id": j.id, "title": j.title} for j in jobs],
    }


@router.get("/{evaluation_id}")
def get_evaluation_detail(
    evaluation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ev = db.query(Evaluation).filter(
        Evaluation.id == evaluation_id,
        Evaluation.user_id == current_user.id,
    ).first()

    if not ev:
        raise HTTPException(status_code=404, detail="Evaluation not found or access denied")

    c = db.query(Candidate).filter(Candidate.id == ev.candidate_id).first()
    j = db.query(Job).filter(Job.id == ev.job_id).first()
    r = db.query(Resume).filter(Resume.candidate_id == ev.candidate_id).first() if c else None

    if r and j:
        analysis = _run_analysis_for_pair(r, j)
    else:
        analysis = {
            "score": ev.score,
            "relation_level": "Strong Match" if (ev.score or 0) >= 75 else "Moderate Match" if (ev.score or 0) >= 50 else "Low Match",
            "confidence_level": "Limited",
            "confidence_notes": "Source resume or job record was deleted.",
            "breakdown": {"semantic_score": 0, "skill_score": 0, "experience_score": 0, "project_relevance_score": 0, "education_score": 0, "preferred_skill_score": 0},
            "weights_used": {},
            "matched_skills": [],
            "missing_skills": [],
            "demonstrated_skills": [],
            "mentioned_skills": [],
            "preferred_matched": [],
            "preferred_missing": [],
            "extra_skills": [],
            "experience_comparison": "",
            "education_comparison": "",
            "project_evidence": [],
            "strengths": [],
            "improvement_areas": [],
            "recommendations": [],
            "interview_questions": [],
            "resume_summary": {},
            "jd_summary": {},
        }

    return {
        "id": ev.id,
        "candidate_id": ev.candidate_id,
        "job_id": ev.job_id,
        "candidate_name": c.full_name if c else "Unknown Candidate",
        "candidate_email": c.email if c else "",
        "job_title": j.title if j else "Unknown Job",
        "company_name": j.company_name if j else None,
        "score": ev.score,
        "relation_level": analysis["relation_level"],
        "recommendation": analysis["relation_level"],
        "confidence_level": analysis.get("confidence_level", "Moderate"),
        "confidence_notes": analysis.get("confidence_notes", ""),
        "breakdown": analysis["breakdown"],
        "weights_used": analysis.get("weights_used", {}),
        "explanation": ev.explanation,
        "matched_skills": analysis["matched_skills"],
        "missing_skills": analysis["missing_skills"],
        "demonstrated_skills": analysis.get("demonstrated_skills", []),
        "mentioned_skills": analysis.get("mentioned_skills", []),
        "preferred_matched": analysis.get("preferred_matched", []),
        "preferred_missing": analysis.get("preferred_missing", []),
        "extra_skills": analysis["extra_skills"],
        "experience_comparison": analysis.get("experience_comparison", ""),
        "education_comparison": analysis.get("education_comparison", ""),
        "project_evidence": analysis.get("project_evidence", []),
        "strengths": analysis.get("strengths", []),
        "improvement_areas": analysis.get("improvement_areas", []),
        "recommendations": analysis["recommendations"],
        "interview_questions": analysis["interview_questions"],
        "years_experience": r.years_experience if r else 0,
        "resume_summary": analysis.get("resume_summary", {}),
        "jd_summary": analysis.get("jd_summary", {}),
        "created_at": ev.created_at,
    }


@router.post("/{candidate_id}/{job_id}")
def evaluate_recruiter_pair(
    candidate_id: int,
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    # Strictly allow recruiter's own candidates OR applicants to recruiter's own jobs
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found or access denied")

    authorized_candidate = candidate.user_id == current_user.id
    if not authorized_candidate:
        has_app = (
            db.query(JobApplication)
            .join(Job, JobApplication.job_id == Job.id)
            .filter(
                JobApplication.candidate_id == candidate_id,
                Job.user_id == current_user.id,
            )
            .first()
        )
        authorized_candidate = has_app is not None

    if not authorized_candidate:
        raise HTTPException(status_code=403, detail="Access denied: You are not authorized to evaluate this candidate resume.")

    resume = db.query(Resume).filter(Resume.candidate_id == candidate_id).first()
    if not resume or not (resume.raw_text or "").strip():
        raise HTTPException(status_code=400, detail="Resume text is empty. Upload or paste valid resume content.")

    job = db.query(Job).filter(Job.id == job_id, Job.user_id == current_user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or access denied")

    if not (job.description or "").strip():
        raise HTTPException(status_code=400, detail="Job description is empty.")

    try:
        result = _run_analysis_for_pair(resume, job)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Evaluation engine error: {str(e)}")

    ev = save_evaluation(
        db=db,
        candidate_id=candidate_id,
        job_id=job_id,
        score=result["score"],
        explanation=result["explanation"],
        user_id=current_user.id,
        role_context="recruiter",
        details=result,
    )

    result["evaluation_id"] = ev.id
    result["candidate_name"] = candidate.full_name
    result["job_title"] = job.title

    return result
