from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.schemas.job import JobCreate, JobUpdate, JobResponse
from app.core.dependencies import get_db, require_recruiter
from app.models.user import User
from app.services.job_service import create_job, get_all_jobs, get_job, serialize_job
from app.ai_engine.parser import parse_skill_input

router = APIRouter(prefix="/jobs", tags=["Recruiter Jobs"])


@router.get("/", response_model=List[JobResponse])
def list_recruiter_jobs(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    jobs = get_all_jobs(db, user_id=current_user.id)
    return [serialize_job(j, current_user.company_name) for j in jobs]


@router.get("/{job_id}", response_model=JobResponse)
def get_recruiter_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    job = get_job(db, job_id, user_id=current_user.id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or access denied")
    return serialize_job(job, current_user.company_name)


@router.post("/", response_model=JobResponse)
def create_recruiter_job(
    payload: JobCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    if not payload.title.strip() or not payload.description.strip():
        raise HTTPException(status_code=400, detail="Job title and description are required.")

    job = create_job(
        db=db,
        title=payload.title,
        description=payload.description,
        required_skills=payload.required_skills,
        user_id=current_user.id,
        preferred_skills=payload.preferred_skills,
        required_experience=payload.required_experience,
        experience_level=payload.experience_level,
        education_requirement=payload.education_requirement,
        company_name=payload.company_name or current_user.company_name,
        is_published=payload.is_published,
        status=payload.status,
    )
    return serialize_job(job, current_user.company_name)


@router.patch("/{job_id}", response_model=JobResponse)
def update_recruiter_job(
    job_id: int,
    payload: JobUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    job = get_job(db, job_id, user_id=current_user.id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or access denied")

    if payload.title is not None:
        job.title = payload.title.strip()
    if payload.description is not None:
        job.description = payload.description.strip()
    if payload.required_skills is not None:
        job.required_skills = ",".join(parse_skill_input(payload.required_skills))
    if payload.preferred_skills is not None:
        job.preferred_skills = ",".join(parse_skill_input(payload.preferred_skills))
    if payload.required_experience is not None:
        job.required_experience = int(payload.required_experience)
    if payload.experience_level is not None:
        job.experience_level = payload.experience_level
    if payload.education_requirement is not None:
        job.education_requirement = payload.education_requirement.strip() or None
    if payload.company_name is not None:
        job.company_name = payload.company_name.strip() or None
    if payload.is_published is not None:
        job.is_published = 1 if payload.is_published else 0
    if payload.status is not None:
        job.status = payload.status

    db.commit()
    db.refresh(job)
    return serialize_job(job, current_user.company_name)


@router.delete("/{job_id}")
def delete_recruiter_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    job = get_job(db, job_id, user_id=current_user.id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or access denied")
    db.delete(job)
    db.commit()
    return {"message": f"Job #{job_id} deleted successfully."}
