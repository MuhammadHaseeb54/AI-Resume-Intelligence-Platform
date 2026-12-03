import json
from datetime import datetime
from typing import Optional
from sqlalchemy.orm import Session
from app.models.evaluation import Evaluation
from app.models.candidate import Candidate
from app.models.job import Job


def save_evaluation(
    db: Session,
    candidate_id: int,
    job_id: int,
    score: float,
    explanation: str,
    user_id: Optional[int] = None,
    role_context: Optional[str] = None,
    details: Optional[dict] = None,
):
    evaluation = Evaluation(
        user_id=user_id,
        candidate_id=candidate_id,
        job_id=job_id,
        score=score,
        explanation=explanation,
        role_context=role_context,
        details_json=json.dumps(details) if details else None,
        created_at=datetime.utcnow().isoformat(),
    )

    db.add(evaluation)
    db.commit()
    db.refresh(evaluation)

    return evaluation


def get_all_evaluations(db: Session, user_id: Optional[int] = None, limit: int = 100):
    query = db.query(Evaluation)
    if user_id is not None:
        query = query.filter(Evaluation.user_id == user_id)
    evals = query.order_by(Evaluation.id.desc()).limit(limit).all()
    results = []
    for ev in evals:
        c = db.query(Candidate).filter(Candidate.id == ev.candidate_id).first()
        j = db.query(Job).filter(Job.id == ev.job_id).first()
        saved_details = None
        if ev.details_json:
            try:
                saved_details = json.loads(ev.details_json)
            except Exception:
                saved_details = None
        results.append({
            "id": ev.id,
            "user_id": ev.user_id,
            "candidate_id": ev.candidate_id,
            "job_id": ev.job_id,
            "candidate_name": c.full_name if c else "Unknown Candidate",
            "candidate_email": c.email if c else "",
            "job_title": j.title if j else "Unknown Job",
            "company_name": j.company_name if j else None,
            "score": ev.score,
            "relation_level": (saved_details or {}).get("relation_level") or (
                "Strong Match" if (ev.score or 0) >= 75 else "Moderate Match" if (ev.score or 0) >= 50 else "Low Match"
            ),
            "confidence_level": (saved_details or {}).get("confidence_level", "Moderate"),
            "explanation": ev.explanation,
            "created_at": ev.created_at,
        })
    return results
