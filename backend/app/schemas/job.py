from pydantic import BaseModel
from typing import List, Optional


class JobCreate(BaseModel):
    title: str
    description: str
    required_skills: List[str] = []
    preferred_skills: List[str] = []
    required_experience: int = 0
    experience_level: str = "any"
    education_requirement: Optional[str] = None
    company_name: Optional[str] = None
    is_published: bool = True
    status: str = "open"


class JobUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    required_skills: Optional[List[str]] = None
    preferred_skills: Optional[List[str]] = None
    required_experience: Optional[int] = None
    experience_level: Optional[str] = None
    education_requirement: Optional[str] = None
    company_name: Optional[str] = None
    is_published: Optional[bool] = None
    status: Optional[str] = None


class JobResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    title: str
    description: str
    required_skills: List[str]
    preferred_skills: List[str] = []
    required_experience: int = 0
    experience_level: str = "any"
    education_requirement: Optional[str] = None
    company_name: Optional[str] = None
    is_published: bool = True
    status: str = "open"
    created_at: Optional[str] = None

    class Config:
        from_attributes = True
