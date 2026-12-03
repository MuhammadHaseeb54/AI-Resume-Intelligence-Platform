from datetime import datetime
from typing import Optional
from sqlalchemy.orm import Session
from app.models.candidate import Candidate
from app.models.resume import Resume


def create_candidate_with_resume(
    db: Session,
    full_name: str,
    email: str,
    phone: str,
    raw_text: str,
    skills: list,
    experience: int,
    user_id: Optional[int] = None,
    file_name: Optional[str] = None,
):
    query = db.query(Candidate).filter(Candidate.email == email)
    if user_id is not None:
        query = query.filter(Candidate.user_id == user_id)
    candidate = query.first()

    if candidate:
        candidate.full_name = full_name
        candidate.phone = phone
        if user_id is not None:
            candidate.user_id = user_id
        db.commit()
        db.refresh(candidate)
    else:
        candidate = Candidate(
            user_id=user_id,
            full_name=full_name,
            email=email,
            phone=phone
        )
        db.add(candidate)
        db.commit()
        db.refresh(candidate)

    now_iso = datetime.utcnow().isoformat()
    resume = db.query(Resume).filter(Resume.candidate_id == candidate.id).first()
    if resume:
        resume.raw_text = raw_text
        resume.parsed_skills = ",".join(skills)
        resume.years_experience = experience
        resume.file_name = file_name or resume.file_name or "pasted-resume.txt"
        if not resume.created_at:
            resume.created_at = now_iso
        db.commit()
        db.refresh(resume)
    else:
        resume = Resume(
            candidate_id=candidate.id,
            raw_text=raw_text,
            parsed_skills=",".join(skills),
            years_experience=experience,
            file_name=file_name or "pasted-resume.txt",
            created_at=now_iso,
        )
        db.add(resume)
        db.commit()
        db.refresh(resume)

    return candidate, resume


def get_user_candidates(db: Session, user_id: Optional[int] = None, limit: int = 100):
    query = db.query(Candidate)
    if user_id is not None:
        query = query.filter(Candidate.user_id == user_id)
    candidates = query.order_by(Candidate.id.desc()).limit(limit).all()
    result = []
    for c in candidates:
        r = db.query(Resume).filter(Resume.candidate_id == c.id).first()
        result.append({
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
        })
    return result


def get_all_candidates(db: Session, limit: int = 50):
    return get_user_candidates(db, user_id=None, limit=limit)


def get_candidate_by_id(db: Session, candidate_id: int, user_id: Optional[int] = None):
    query = db.query(Candidate).filter(Candidate.id == candidate_id)
    if user_id is not None:
        query = query.filter(Candidate.user_id == user_id)
    candidate = query.first()
    if not candidate:
        return None
    r = db.query(Resume).filter(Resume.candidate_id == candidate.id).first()
    return {
        "id": candidate.id,
        "user_id": candidate.user_id,
        "full_name": candidate.full_name,
        "email": candidate.email,
        "phone": candidate.phone,
        "years_experience": r.years_experience if r else 0,
        "skills": r.parsed_skills.split(",") if (r and r.parsed_skills) else [],
        "raw_text": r.raw_text if r else "",
        "file_name": (r.file_name if r and r.file_name else "pasted-resume.txt"),
        "created_at": r.created_at if r else None,
    }
