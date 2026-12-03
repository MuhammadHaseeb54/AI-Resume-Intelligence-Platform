from fastapi import APIRouter, HTTPException, status

router = APIRouter(prefix="/users", tags=["Users"])


@router.post("/")
def disabled_public_user_creation():
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Public user creation on /users is disabled. Use /api/v1/auth/register with explicit role selection.",
    )
