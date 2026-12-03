from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, require_recruiter
from app.models.user import User
from app.models.candidate import Candidate
from app.models.job import Job
from app.models.evaluation import Evaluation
from app.models.application import JobApplication
from app.services.evaluation_db_service import get_all_evaluations

router = APIRouter(prefix="/recruiter", tags=["Recruiter"])


class ApplicationStatusUpdate(BaseModel):
    status: str


@router.get("/dashboard")
def recruiter_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    jobs = db.query(Job).filter(Job.user_id == current_user.id).all()
    own_cands = db.query(Candidate).filter(Candidate.user_id == current_user.id).all()
    apps = (
        db.query(JobApplication, Candidate, Job)
        .join(Candidate, JobApplication.candidate_id == Candidate.id)
        .join(Job, JobApplication.job_id == Job.id)
        .filter(Job.user_id == current_user.id)
        .order_by(JobApplication.id.desc())
        .all()
    )
    accessible_cand_count = len({c.id for c in own_cands} | {a[1].id for a in apps})

    evals = (
        db.query(Evaluation)
        .filter(Evaluation.user_id == current_user.id)
        .order_by(Evaluation.id.desc())
        .all()
    )
    scores = [float(e.score or 0) for e in evals]
    avg_score = round(sum(scores) / len(scores), 1) if scores else 0.0
    recent_evaluations = get_all_evaluations(db, user_id=current_user.id, limit=5)

    recent_activity = []
    for app_obj, cand_obj, job_obj in apps[:5]:
        recent_activity.append({
            "type": "application",
            "id": app_obj.id,
            "summary": f"{cand_obj.full_name} applied for {job_obj.title}",
            "status": app_obj.status,
            "timestamp": app_obj.created_at,
        })
    for ev_item in recent_evaluations[:5]:
        recent_activity.append({
            "type": "evaluation",
            "id": ev_item["id"],
            "summary": f"Evaluated {ev_item['candidate_name']} for {ev_item['job_title']} ({ev_item['score']}%)",
            "status": ev_item["relation_level"],
            "timestamp": ev_item.get("created_at"),
        })

    return {
        "total_jobs": len(jobs),
        "total_candidates": accessible_cand_count,
        "total_applications": len(apps),
        "total_evaluations": len(evals),
        "average_score": avg_score,
        "recent_evaluations": recent_evaluations,
        "recent_activity": recent_activity[:8],
    }


@router.get("/applications")
def list_recruiter_applications(
    job_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    query = (
        db.query(JobApplication, Candidate, Job)
        .join(Candidate, JobApplication.candidate_id == Candidate.id)
        .join(Job, JobApplication.job_id == Job.id)
        .filter(Job.user_id == current_user.id)
    )
    if job_id is not None:
        query = query.filter(Job.id == job_id)

    rows = query.order_by(JobApplication.id.desc()).all()
    results = []
    for app_obj, cand_obj, job_obj in rows:
        ev = db.query(Evaluation).filter(Evaluation.id == app_obj.evaluation_id).first() if app_obj.evaluation_id else None
        results.append({
            "id": app_obj.id,
            "candidate_id": cand_obj.id,
            "candidate_name": cand_obj.full_name,
            "candidate_email": cand_obj.email,
            "job_id": job_obj.id,
            "job_title": job_obj.title,
            "status": app_obj.status,
            "match_score": ev.score if ev else None,
            "cover_note": app_obj.cover_note,
            "created_at": app_obj.created_at,
        })
    return results


@router.patch("/applications/{application_id}")
def update_application_status(
    application_id: int,
    payload: ApplicationStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    valid_statuses = ("applied", "reviewed", "shortlisted", "rejected")
    if payload.status not in valid_statuses:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status. Must be one of: {', '.join(valid_statuses)}",
        )

    row = (
        db.query(JobApplication, Job)
        .join(Job, JobApplication.job_id == Job.id)
        .filter(
            JobApplication.id == application_id,
            Job.user_id == current_user.id,
        )
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Application not found or access denied")

    app_obj = row[0]
    app_obj.status = payload.status
    app_obj.updated_at = datetime.utcnow().isoformat()
    db.commit()
    db.refresh(app_obj)
    return {"id": app_obj.id, "status": app_obj.status}
