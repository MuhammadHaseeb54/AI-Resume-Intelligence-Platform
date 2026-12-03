from pydantic import BaseModel, EmailStr
from typing import List


class ResumeUploadRequest(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    resume_text: str


class ResumeUploadResponse(BaseModel):
    candidate_id: int
    extracted_skills: List[str]
    years_experience: int