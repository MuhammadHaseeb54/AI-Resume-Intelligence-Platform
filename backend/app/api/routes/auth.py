from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    RefreshTokenRequest,
    RoleUpdateRequest,
    ProfileUpdateRequest,
    TokenResponse,
    UserBrief,
)
from app.core.dependencies import get_db, get_current_user, is_recruiter_role
from app.services.auth_service import (
    login_user,
    register_user,
    refresh_user_session,
    serialize_user,
)
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    result, error_msg = login_user(
        db,
        payload.email.strip().lower(),
        payload.password,
        expected_role=payload.expected_role,
    )

    if result == "ROLE_MISMATCH":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=error_msg,
        )

    if not result:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=error_msg or "Invalid email or password. Please try again.",
        )

    return result


@router.post("/register", response_model=TokenResponse)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    if not payload.full_name.strip():
        raise HTTPException(status_code=400, detail="Full name is required")
    if not payload.email.strip() or "@" not in payload.email:
        raise HTTPException(status_code=400, detail="Valid email address is required")
    if len(payload.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    if payload.confirm_password is not None and payload.password != payload.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")

    raw_role = (payload.role or "").strip().lower()
    if raw_role not in ("job_seeker", "candidate", "recruiter"):
        raise HTTPException(
            status_code=400,
            detail="Account role must be explicitly selected as either 'job_seeker' or 'recruiter'."
        )

    if raw_role == "recruiter" and not (payload.company_name or "").strip():
        raise HTTPException(
            status_code=400,
            detail="Company name is required for Recruiter registration."
        )

    try:
        result = register_user(
            db,
            payload.full_name.strip(),
            payload.email.strip().lower(),
            payload.password,
            raw_role,
            company_name=payload.company_name,
            designation=payload.designation,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    if not result:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists. Please log in."
        )

    return result


@router.post("/refresh", response_model=TokenResponse)
def refresh_token(payload: RefreshTokenRequest, db: Session = Depends(get_db)):
    result = refresh_user_session(db, payload.refresh_token)
    if not result:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token. Please sign in again.",
        )
    return result


@router.patch("/role")
def block_role_mutation(
    payload: RoleUpdateRequest,
    current_user: User = Depends(get_current_user),
):
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail=(
            "Account roles cannot be switched dynamically. Job Seeker and Recruiter "
            "accounts are strictly separated for data security."
        ),
    )


@router.get("/me", response_model=UserBrief)
def get_me(current_user: User = Depends(get_current_user)):
    return serialize_user(current_user)


@router.patch("/me", response_model=UserBrief)
def update_me(
    payload: ProfileUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if payload.role is not None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Role changes are not permitted. Account type is permanent.",
        )

    if payload.full_name is not None:
        clean_name = payload.full_name.strip()
        if not clean_name:
            raise HTTPException(status_code=400, detail="Full name cannot be empty")
        current_user.full_name = clean_name

    if is_recruiter_role(current_user.role):
        if payload.company_name is not None:
            current_user.company_name = payload.company_name.strip() or None
        if payload.designation is not None:
            current_user.designation = payload.designation.strip() or None

    if payload.bio is not None:
        current_user.bio = payload.bio.strip() or None

    db.commit()
    db.refresh(current_user)
    return serialize_user(current_user)
