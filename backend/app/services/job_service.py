from datetime import datetime
from typing import Optional
from sqlalchemy.orm import Session
from app.models.job import Job
from app.models.user import User
from app.ai_engine.parser import parse_skill_input, parse_jd_structured


def serialize_job(job: Job, recruiter_company: Optional[str] = None) -> dict:
    req_list = parse_skill_input(job.required_skills)
    pref_list = parse_skill_input(job.preferred_skills)
    return {
        "id": job.id,
        "user_id": job.user_id,
        "title": job.title,
        "description": job.description,
        "required_skills": req_list,
        "preferred_skills": pref_list,
        "required_experience": int(job.required_experience or 0),
        "experience_level": job.experience_level or "any",
        "education_requirement": job.education_requirement,
        "company_name": job.company_name or recruiter_company or "Independent Recruiter",
        "is_published": bool(1 if job.is_published is None else job.is_published),
        "status": job.status or "open",
        "created_at": job.created_at,
    }


def create_job(
    db: Session,
    title: str,
    description: str,
    required_skills: list,
    user_id: Optional[int] = None,
    preferred_skills: Optional[list] = None,
    required_experience: int = 0,
    experience_level: str = "any",
    education_requirement: Optional[str] = None,
    company_name: Optional[str] = None,
    is_published: bool = True,
    status: str = "open",
):
    parsed = parse_jd_structured(
        title=title,
        description=description,
        explicit_required_skills=required_skills,
        explicit_preferred_skills=preferred_skills,
        explicit_required_exp=required_experience,
        explicit_experience_level=experience_level,
        explicit_education=education_requirement,
    )

    comp = (company_name or "").strip() or None
    if not comp and user_id:
        owner = db.query(User).filter(User.id == user_id).first()
        if owner and owner.company_name:
            comp = owner.company_name

    job = Job(
        user_id=user_id,
        title=title.strip(),
        description=description.strip(),
        required_skills=",".join(parsed["required_skills"]),
        preferred_skills=",".join(parsed["preferred_skills"]),
        required_experience=parsed["min_experience_years"] if required_experience == 0 else int(required_experience),
        experience_level=experience_level if experience_level not in ("", "any") else parsed["required_level"],
        education_requirement=(education_requirement or "").strip() or parsed["education_requirement"] or None,
        company_name=comp,
        is_published=1 if is_published else 0,
        status=status or "open",
        created_at=datetime.utcnow().isoformat(),
    )

    db.add(job)
    db.commit()
    db.refresh(job)

    return job


def get_job(db: Session, job_id: int, user_id: Optional[int] = None):
    query = db.query(Job).filter(Job.id == job_id)
    if user_id is not None:
        query = query.filter(Job.user_id == user_id)
    return query.first()


def get_all_jobs(db: Session, user_id: Optional[int] = None, limit: int = 100):
    query = db.query(Job)
    if user_id is not None:
        query = query.filter(Job.user_id == user_id)
    return query.order_by(Job.id.desc()).limit(limit).all()


def get_published_jobs(db: Session, limit: int = 100):
    return (
        db.query(Job)
        .filter(
            (Job.is_published == 1) | (Job.is_published == None),
            (Job.status == "open") | (Job.status == None),
            Job.user_id != None,
        )
        .order_by(Job.id.desc())
        .limit(limit)
        .all()
    )
