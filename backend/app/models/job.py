from sqlalchemy import Column, Integer, String, Text, ForeignKey
from app.database.base import Base


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    required_skills = Column(Text)
    preferred_skills = Column(Text, nullable=True)
    required_experience = Column(Integer, default=0)
    experience_level = Column(String, default="any")
    education_requirement = Column(String, nullable=True)
    company_name = Column(String, nullable=True)
    is_published = Column(Integer, default=1)
    status = Column(String, default="open")
    created_at = Column(String, nullable=True)
