from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, Form
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, require_job_seeker
from app.models.user import User
from app.models.candidate import Candidate
from app.models.resume import Resume
from app.models.job import Job
from app.models.evaluation import Evaluation
from app.models.saved_job import SavedJob
from app.models.application import JobApplication
from app.services.job_service import serialize_job, create_job
from app.services.resume_service import process_resume_text, extract_text_from_upload
from app.services.resume_db_service import create_candidate_with_resume
from app.services.evaluation_service import evaluate_candidate
from app.services.evaluation_db_service import save_evaluation, get_all_evaluations
from app.ai_engine.parser import parse_skill_input

router = APIRouter(prefix="/seeker", tags=["Job Seeker"])


class ApplicationCreate(BaseModel):
    job_id: int
    candidate_id: int
    cover_note: Optional[str] = None


@router.get("/dashboard")
def seeker_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_job_seeker),
):
    my_resumes = db.query(Candidate).filter(Candidate.user_id == current_user.id).all()
    saved = db.query(SavedJob).filter(SavedJob.user_id == current_user.id).all()
    apps = db.query(JobApplication).filter(JobApplication.user_id == current_user.id).all()
    evals = db.query(Evaluation).filter(Evaluation.user_id == current_user.id).order_by(Evaluation.id.desc()).all()
    published_count = (
        db.query(Job)
        .filter((Job.is_published == 1) | (Job.is_published == None), (Job.status == "open") | (Job.status == None), Job.user_id != None)
        .count()
    )

    scores = [float(e.score or 0) for e in evals]
    avg_score = round(sum(scores) / len(scores), 1) if scores else 0.0

    recent_evals = get_all_evaluations(db, user_id=current_user.id, limit=5)

    return {
        "total_resumes": len(my_resumes),
        "saved_jobs_count": len(saved),
        "applications_count": len(apps),
        "evaluations_count": len(evals),
        "published_jobs_count": published_count,
        "average_score": avg_score,
        "recent_evaluations": recent_evals,
    }


@router.get("/jobs")
def browse_published_jobs(
    q: Optional[str] = Query(None),
    level: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_job_seeker),
):
    query = db.query(Job).filter(
        (Job.is_published == 1) | (Job.is_published == None),
        (Job.status == "open") | (Job.status == None),
        Job.user_id != None,
    )
    jobs = query.order_by(Job.id.desc()).all()

    saved_ids = {
        s.job_id for s in db.query(SavedJob).filter(SavedJob.user_id == current_user.id).all()
    }
    applied_map = {
        a.job_id: a.status
        for a in db.query(JobApplication).filter(JobApplication.user_id == current_user.id).all()
    }

    owner_companies = {
        u.id: u.company_name
        for u in db.query(User).filter(User.role == "recruiter").all()
    }

    results = []
    search_q = (q or "").strip().lower()
    level_q = (level or "").strip().lower()

    for j in jobs:
        data = serialize_job(j, owner_companies.get(j.user_id))
        if search_q:
            blob = f"{data['title']} {data['company_name']} {data['description']} {' '.join(data['required_skills'])}".lower()
            if search_q not in blob:
                continue
        if level_q and level_q != "all":
            if (data.get("experience_level") or "any").lower() != level_q:
                continue
        data["is_saved"] = j.id in saved_ids
        data["application_status"] = applied_map.get(j.id)
        data["has_applied"] = j.id in applied_map
        results.append(data)

    return results


@router.get("/jobs/{job_id}")
def get_published_job_detail(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_job_seeker),
):
    job = db.query(Job).filter(
        Job.id == job_id,
        (Job.is_published == 1) | (Job.is_published == None),
        Job.user_id != None,
    ).first()
    if not job:
        raise HTTPException(status_code=404, detail="Published job not found.")

    owner = db.query(User).filter(User.id == job.user_id).first()
    data = serialize_job(job, owner.company_name if owner else None)
    saved = db.query(SavedJob).filter(SavedJob.user_id == current_user.id, SavedJob.job_id == job_id).first()
    app = db.query(JobApplication).filter(JobApplication.user_id == current_user.id, JobApplication.job_id == job_id).first()
    data["is_saved"] = saved is not None
    data["has_applied"] = app is not None
    data["application_status"] = app.status if app else None
    return data


@router.get("/saved-jobs")
def list_saved_jobs(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_job_seeker),
):
    rows = (
        db.query(SavedJob, Job)
        .join(Job, SavedJob.job_id == Job.id)
        .filter(SavedJob.user_id == current_user.id)
        .order_by(SavedJob.id.desc())
        .all()
    )
    applied_map = {
        a.job_id: a.status
        for a in db.query(JobApplication).filter(JobApplication.user_id == current_user.id).all()
    }
    results = []
    for s_obj, j in rows:
        owner = db.query(User).filter(User.id == j.user_id).first()
        data = serialize_job(j, owner.company_name if owner else None)
        data["is_saved"] = True
        data["saved_at"] = s_obj.created_at
        data["has_applied"] = j.id in applied_map
        data["application_status"] = applied_map.get(j.id)
        results.append(data)
    return results


@router.post("/saved-jobs/{job_id}")
def save_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_job_seeker),
):
    job = db.query(Job).filter(
        Job.id == job_id,
        (Job.is_published == 1) | (Job.is_published == None),
        Job.user_id != None,
    ).first()
    if not job:
        raise HTTPException(status_code=404, detail="Published job not found.")

    existing = db.query(SavedJob).filter(
        SavedJob.user_id == current_user.id,
        SavedJob.job_id == job_id,
    ).first()
    if existing:
        return {"message": "Job is already in your saved list.", "saved": True}

    entry = SavedJob(
        user_id=current_user.id,
        job_id=job_id,
        created_at=datetime.utcnow().isoformat(),
    )
    db.add(entry)
    db.commit()
    return {"message": "Job saved successfully.", "saved": True}


@router.delete("/saved-jobs/{job_id}")
def unsave_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_job_seeker),
):
    existing = db.query(SavedJob).filter(
        SavedJob.user_id == current_user.id,
        SavedJob.job_id == job_id,
    ).first()
    if existing:
        db.delete(existing)
        db.commit()
    return {"message": "Removed from saved jobs.", "saved": False}


@router.get("/applications")
def list_my_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_job_seeker),
):
    apps = (
        db.query(JobApplication)
        .filter(JobApplication.user_id == current_user.id)
        .order_by(JobApplication.id.desc())
        .all()
    )
    results = []
    for app in apps:
        j = db.query(Job).filter(Job.id == app.job_id).first()
        c = db.query(Candidate).filter(Candidate.id == app.candidate_id).first()
        ev = db.query(Evaluation).filter(Evaluation.id == app.evaluation_id).first() if app.evaluation_id else None
        results.append({
            "id": app.id,
            "job_id": app.job_id,
            "job_title": j.title if j else f"Job #{app.job_id}",
            "company_name": j.company_name if j else None,
            "candidate_id": app.candidate_id,
            "candidate_name": c.full_name if c else "Resume",
            "status": app.status,
            "evaluation_id": app.evaluation_id,
            "match_score": ev.score if ev else None,
            "cover_note": app.cover_note,
            "created_at": app.created_at,
            "updated_at": app.updated_at,
        })
    return results


@router.post("/applications")
def apply_to_job(
    payload: ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_job_seeker),
):
    job = db.query(Job).filter(
        Job.id == payload.job_id,
        (Job.is_published == 1) | (Job.is_published == None),
        (Job.status == "open") | (Job.status == None),
        Job.user_id != None,
    ).first()
    if not job:
        raise HTTPException(status_code=404, detail="Published open job not found.")

    cand = db.query(Candidate).filter(
        Candidate.id == payload.candidate_id,
        Candidate.user_id == current_user.id,
    ).first()
    if not cand:
        raise HTTPException(status_code=403, detail="Selected resume does not belong to your account.")

    resume = db.query(Resume).filter(Resume.candidate_id == cand.id).first()
    if not resume or not (resume.raw_text or "").strip():
        raise HTTPException(status_code=400, detail="Selected resume has empty text.")

    existing = db.query(JobApplication).filter(
        JobApplication.user_id == current_user.id,
        JobApplication.job_id == payload.job_id,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="You have already applied to this job.")

    analysis = evaluate_candidate(
        resume_text=resume.raw_text or "",
        jd_text=job.description or "",
        skills_found=parse_skill_input(resume.parsed_skills),
        required_skills=parse_skill_input(job.required_skills),
        experience=resume.years_experience or 0,
        job_title=job.title or "",
        preferred_skills=parse_skill_input(job.preferred_skills),
        required_experience=int(job.required_experience or 0),
        experience_level=job.experience_level or "any",
        education_requirement=job.education_requirement,
    )

    ev = save_evaluation(
        db=db,
        candidate_id=cand.id,
        job_id=job.id,
        score=analysis["score"],
        explanation=analysis["explanation"],
        user_id=current_user.id,
        role_context="job_seeker",
        details=analysis,
    )

    now = datetime.utcnow().isoformat()
    app_obj = JobApplication(
        user_id=current_user.id,
        candidate_id=cand.id,
        job_id=job.id,
        status="applied",
        evaluation_id=ev.id,
        cover_note=(payload.cover_note or "").strip() or None,
        created_at=now,
        updated_at=now,
    )
    db.add(app_obj)
    db.commit()
    db.refresh(app_obj)

    return {
        "application_id": app_obj.id,
        "status": app_obj.status,
        "evaluation_id": ev.id,
        "match_score": analysis["score"],
        "relation_level": analysis["relation_level"],
        "message": "Application submitted successfully.",
    }


@router.post("/evaluate/{candidate_id}/{job_id}")
def seeker_self_evaluate(
    candidate_id: int,
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_job_seeker),
):
    cand = db.query(Candidate).filter(
        Candidate.id == candidate_id,
        Candidate.user_id == current_user.id,
    ).first()
    if not cand:
        raise HTTPException(status_code=403, detail="Resume not found or does not belong to your account.")

    resume = db.query(Resume).filter(Resume.candidate_id == cand.id).first()
    if not resume or not (resume.raw_text or "").strip():
        raise HTTPException(status_code=400, detail="Resume text is empty.")

    job = db.query(Job).filter(
        Job.id == job_id,
        ((Job.is_published == 1) & (Job.user_id != None)) | (Job.user_id == current_user.id),
    ).first()
    if not job:
        raise HTTPException(status_code=404, detail="Published job not found.")

    result = evaluate_candidate(
        resume_text=resume.raw_text or "",
        jd_text=job.description or "",
        skills_found=parse_skill_input(resume.parsed_skills),
        required_skills=parse_skill_input(job.required_skills),
        experience=resume.years_experience or 0,
        job_title=job.title or "",
        preferred_skills=parse_skill_input(job.preferred_skills),
        required_experience=int(job.required_experience or 0),
        experience_level=job.experience_level or "any",
        education_requirement=job.education_requirement,
    )

    ev = save_evaluation(
        db=db,
        candidate_id=cand.id,
        job_id=job.id,
        score=result["score"],
        explanation=result["explanation"],
        user_id=current_user.id,
        role_context="job_seeker",
        details=result,
    )

    result["evaluation_id"] = ev.id
    result["candidate_name"] = cand.full_name
    result["job_title"] = job.title
    return result


@router.post("/evaluate-custom")
async def seeker_evaluate_custom_jd(
    job_title: str = Form(...),
    job_description: str = Form(...),
    company_name: Optional[str] = Form(""),
    required_skills: Optional[str] = Form(""),
    preferred_skills: Optional[str] = Form(""),
    required_experience: int = Form(0),
    experience_level: str = Form("any"),
    education_requirement: Optional[str] = Form(""),
    candidate_id: Optional[int] = Form(None),
    full_name: Optional[str] = Form(""),
    email: Optional[str] = Form(""),
    phone: Optional[str] = Form(""),
    resume_text: Optional[str] = Form(None),
    resume_file: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_job_seeker),
):
    """Evaluate a job seeker's existing or newly uploaded resume against an unlisted custom Job Description."""
    clean_title = (job_title or "").strip()
    clean_jd = (job_description or "").strip()
    if not clean_title:
        raise HTTPException(status_code=400, detail="Job title is required.")
    if len(clean_jd) < 20:
        raise HTTPException(
            status_code=400,
            detail="Please provide a complete job description (at least 20 characters).",
        )

    created_new_resume = False

    if candidate_id is not None:
        cand = db.query(Candidate).filter(
            Candidate.id == candidate_id,
            Candidate.user_id == current_user.id,
        ).first()
        if not cand:
            raise HTTPException(
                status_code=403,
                detail="Selected resume not found or does not belong to your account.",
            )
        resume = db.query(Resume).filter(Resume.candidate_id == cand.id).first()
        if not resume or not (resume.raw_text or "").strip():
            raise HTTPException(status_code=400, detail="Selected resume text is empty.")
    else:
        final_resume = await extract_text_from_upload(
            resume_file=resume_file,
            resume_text=resume_text,
        )
        processed = process_resume_text(final_resume)
        cand, resume = create_candidate_with_resume(
            db=db,
            full_name=(full_name or current_user.full_name or "Candidate").strip(),
            email=(email or current_user.email).strip(),
            phone=(phone or getattr(current_user, "phone", None) or "").strip(),
            raw_text=final_resume,
            skills=processed["skills"],
            experience=processed["experience"],
            user_id=current_user.id,
            file_name=(resume_file.filename if resume_file else "custom-check-resume.txt"),
        )
        created_new_resume = True

    custom_job = create_job(
        db=db,
        title=clean_title,
        description=clean_jd,
        required_skills=parse_skill_input(required_skills),
        user_id=current_user.id,
        preferred_skills=parse_skill_input(preferred_skills),
        required_experience=int(required_experience or 0),
        experience_level=experience_level or "any",
        education_requirement=(education_requirement or "").strip() or None,
        company_name=(company_name or "").strip() or "Custom External Job",
        is_published=False,
        status="custom",
    )

    result = evaluate_candidate(
        resume_text=resume.raw_text or "",
        jd_text=custom_job.description or "",
        skills_found=parse_skill_input(resume.parsed_skills),
        required_skills=parse_skill_input(custom_job.required_skills),
        experience=resume.years_experience or 0,
        job_title=custom_job.title or "",
        preferred_skills=parse_skill_input(custom_job.preferred_skills),
        required_experience=int(custom_job.required_experience or 0),
        experience_level=custom_job.experience_level or "any",
        education_requirement=custom_job.education_requirement,
    )

    ev = save_evaluation(
        db=db,
        candidate_id=cand.id,
        job_id=custom_job.id,
        score=result["score"],
        explanation=result["explanation"],
        user_id=current_user.id,
        role_context="job_seeker",
        details=result,
    )

    result["evaluation_id"] = ev.id
    result["candidate_id"] = cand.id
    result["job_id"] = custom_job.id
    result["candidate_name"] = cand.full_name
    result["job_title"] = custom_job.title
    result["company_name"] = custom_job.company_name
    result["created_new_resume"] = created_new_resume
    return result


@router.get("/evaluations")
def seeker_evaluation_results(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_job_seeker),
):
    return get_all_evaluations(db, user_id=current_user.id)
