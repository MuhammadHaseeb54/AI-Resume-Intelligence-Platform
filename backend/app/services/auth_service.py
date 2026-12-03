from typing import Optional
from sqlalchemy.orm import Session
from app.models.user import User
from app.core.security import (
    verify_password,
    hash_password,
    create_access_token,
    create_refresh_token,
    decode_token,
)
from app.core.dependencies import canonical_role, is_recruiter_role, is_job_seeker_role


def serialize_user(user: User) -> dict:
    acct_type = "recruiter" if is_recruiter_role(user.role) else "job_seeker"
    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,
        "account_type": acct_type,
        "company_name": user.company_name,
        "designation": user.designation,
        "bio": user.bio,
    }


def _issue_tokens(user: User) -> dict:
    claims = {"sub": user.email, "uid": user.id, "role": canonical_role(user.role)}
    return {
        "access_token": create_access_token(claims),
        "refresh_token": create_refresh_token(claims),
        "token_type": "bearer",
        "user": serialize_user(user),
    }


def login_user(db: Session, email: str, password: str, expected_role: Optional[str] = None):
    user = db.query(User).filter(User.email == email).first()

    if not user:
        return None, "Invalid email or password. Please try again."

    if not verify_password(password, user.password_hash):
        return None, "Invalid email or password. Please try again."

    if expected_role:
        exp_norm = canonical_role(expected_role)
        actual_norm = canonical_role(user.role)
        if exp_norm != actual_norm:
            actual_label = "Recruiter" if actual_norm == "recruiter" else "Job Seeker"
            exp_label = "Recruiter" if exp_norm == "recruiter" else "Job Seeker"
            return "ROLE_MISMATCH", (
                f"This email is registered as a {actual_label} account and cannot sign in under {exp_label} mode."
            )

    return _issue_tokens(user), None


def register_user(
    db: Session,
    full_name: str,
    email: str,
    password: str,
    role: str,
    company_name: Optional[str] = None,
    designation: Optional[str] = None,
):
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        return None

    clean_role = (role or "").strip().lower()
    if clean_role == "candidate":
        clean_role = "job_seeker"
    if clean_role not in ("job_seeker", "recruiter"):
        raise ValueError("Invalid role. Choose 'job_seeker' or 'recruiter'.")

    user = User(
        full_name=full_name,
        email=email,
        password_hash=hash_password(password),
        role=clean_role,
        company_name=(company_name or "").strip() or None if clean_role == "recruiter" else None,
        designation=(designation or "").strip() or None if clean_role == "recruiter" else None,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return _issue_tokens(user)


def refresh_user_session(db: Session, refresh_token: str):
    payload = decode_token(refresh_token, expected_type="refresh")
    if not payload or "sub" not in payload:
        return None
    user = db.query(User).filter(User.email == payload["sub"]).first()
    if not user:
        return None
    return _issue_tokens(user)
