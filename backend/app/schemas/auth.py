from pydantic import BaseModel
from typing import Optional


class LoginRequest(BaseModel):
    email: str
    password: str
    expected_role: Optional[str] = None


class RegisterRequest(BaseModel):
    full_name: str
    email: str
    password: str
    confirm_password: Optional[str] = None
    role: str
    company_name: Optional[str] = None
    designation: Optional[str] = None


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class RoleUpdateRequest(BaseModel):
    role: str


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    company_name: Optional[str] = None
    designation: Optional[str] = None
    bio: Optional[str] = None
    role: Optional[str] = None


class UserBrief(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    account_type: Optional[str] = None
    company_name: Optional[str] = None
    designation: Optional[str] = None
    bio: Optional[str] = None

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: Optional[str] = None
    token_type: str = "bearer"
    user: Optional[UserBrief] = None
