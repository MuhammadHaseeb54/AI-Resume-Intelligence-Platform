from typing import Optional
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user, is_recruiter_role
from app.models.user import User
from app.models.candidate import Candidate
from app.models.job import Job
from app.models.application import JobApplication
from app.models.resume import Resume
from app.services.resume_service import process_resume_text, extract_text_from_upload
from app.services.resume_db_service import create_candidate_with_resume, get_user_candidates

router = APIRouter(prefix="/resumes", tags=["Resumes"])


def _authorized_candidate_for_user(db: Session, candidate_id: int, current_user: User) -> Optional[dict]:
    c = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not c:
        return None

    source = None
    app_status = None
    if c.user_id == current_user.id:
        source = "uploaded"
    elif is_recruiter_role(current_user.role):
        # Recruiter may access candidates who explicitly applied to one of this recruiter's own jobs
        app_row = (
            db.query(JobApplication, Job)
            .join(Job, JobApplication.job_id == Job.id)
            .filter(
                JobApplication.candidate_id == c.id,
                Job.user_id == current_user.id,
            )
            .order_by(JobApplication.id.desc())
            .first()
        )
        if app_row:
            source = "applicant"
            app_status = app_row[0].status

    if not source:
        return None

    r = db.query(Resume).filter(Resume.candidate_id == c.id).first()
    structured = process_resume_text(r.raw_text or "").get("structured", {}) if r else {}
    return {
        "id": c.id,
        "user_id": c.user_id,
        "full_name": c.full_name,
        "email": c.email,
        "phone": c.phone,
        "years_experience": r.years_experience if r else 0,
        "skills": r.parsed_skills.split(",") if (r and r.parsed_skills) else [],
        "raw_text": r.raw_text if r else "",
        "file_name": (r.file_name if r and r.file_name else "pasted-resume.txt"),
        "created_at": r.created_at if r else None,
        "source": source,
        "application_status": app_status,
        "seniority_tier": structured.get("seniority_tier", "fresher"),
        "education": structured.get("education", []),
        "internships": structured.get("internships", []),
        "academic_projects": structured.get("academic_projects", []),
        "work_experience": structured.get("work_experience", []),
        "certifications": structured.get("certifications", []),
    }


@router.get("/candidates")
def list_candidates(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    own = get_user_candidates(db, user_id=current_user.id)
    for item in own:
        item["source"] = "uploaded"
        structured = process_resume_text(item.get("raw_text", "")).get("structured", {})
        item["seniority_tier"] = structured.get("seniority_tier", "fresher")
        item["education"] = structured.get("education", [])
        item["academic_projects"] = structured.get("academic_projects", [])
        item["internships"] = structured.get("internships", [])
        item["work_experience"] = structured.get("work_experience", [])

    if not is_recruiter_role(current_user.role):
        return own

    # Include applicants to this recruiter's own jobs without duplicates
    seen_ids = {item["id"] for item in own}
    applicant_rows = (
        db.query(JobApplication, Candidate, Job)
        .join(Candidate, JobApplication.candidate_id == Candidate.id)
        .join(Job, JobApplication.job_id == Job.id)
        .filter(Job.user_id == current_user.id)
        .order_by(JobApplication.id.desc())
        .all()
    )

    for app_obj, cand_obj, job_obj in applicant_rows:
        if cand_obj.id in seen_ids:
            continue
        seen_ids.add(cand_obj.id)
        r = db.query(Resume).filter(Resume.candidate_id == cand_obj.id).first()
        structured = process_resume_text(r.raw_text or "").get("structured", {}) if r else {}
        own.append({
            "id": cand_obj.id,
            "user_id": cand_obj.user_id,
            "full_name": cand_obj.full_name,
            "email": cand_obj.email,
            "phone": cand_obj.phone,
            "years_experience": r.years_experience if r else 0,
            "skills": r.parsed_skills.split(",") if (r and r.parsed_skills) else [],
            "raw_text": r.raw_text if r else "",
            "file_name": (r.file_name if r and r.file_name else "applicant-resume.txt"),
            "created_at": r.created_at if r else None,
            "source": "applicant",
            "applied_job_id": job_obj.id,
            "applied_job_title": job_obj.title,
            "application_id": app_obj.id,
            "application_status": app_obj.status,
            "seniority_tier": structured.get("seniority_tier", "fresher"),
            "education": structured.get("education", []),
        })

    return own


@router.get("/candidates/{candidate_id}")
def get_candidate(
    candidate_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    candidate = _authorized_candidate_for_user(db, candidate_id, current_user)
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate resume not found or access denied")
    return candidate


@router.post("/upload")
async def upload_resume(
    full_name: str = Form(...),
    email: str = Form(...),
    phone: Optional[str] = Form(""),
    resume_text: Optional[str] = Form(None),
    resume_file: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    final_resume = await extract_text_from_upload(resume_file=resume_file, resume_text=resume_text)
    processed = process_resume_text(final_resume)

    candidate, resume = create_candidate_with_resume(
        db,
        full_name.strip(),
        email.strip(),
        (phone or "").strip(),
        final_resume,
        processed["skills"],
        processed["experience"],
        user_id=current_user.id,
        file_name=(resume_file.filename if resume_file else "pasted-resume.txt"),
    )

    return {
        "candidate_id": candidate.id,
        "full_name": candidate.full_name,
        "email": candidate.email,
        "phone": candidate.phone,
        "file_name": resume.file_name,
        "created_at": resume.created_at,
        "message": "Resume uploaded successfully",
        "extracted_skills": processed["skills"],
        "years_experience": processed["experience"],
        "structured_profile": processed["structured"],
    }


@router.delete("/candidates/{candidate_id}")
def delete_candidate_resume(
    candidate_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    candidate = db.query(Candidate).filter(
        Candidate.id == candidate_id,
        Candidate.user_id == current_user.id,
    ).first()
    if not candidate:
        raise HTTPException(
            status_code=404,
            detail="Resume not found or you do not have permission to delete it.",
        )

    from app.models.evaluation import Evaluation
    db.query(JobApplication).filter(JobApplication.candidate_id == candidate.id).delete(synchronize_session=False)
    db.query(Evaluation).filter(Evaluation.candidate_id == candidate.id, Evaluation.user_id == current_user.id).delete(synchronize_session=False)
    db.query(Resume).filter(Resume.candidate_id == candidate.id).delete(synchronize_session=False)
    db.delete(candidate)
    db.commit()
    return {"message": f"Resume #{candidate_id} deleted successfully."}
