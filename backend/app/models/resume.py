from sqlalchemy import Column, Integer, ForeignKey, Text, String
from app.database.base import Base


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"))
    raw_text = Column(Text)
    parsed_skills = Column(Text)
    years_experience = Column(Integer, default=0)
    file_name = Column(String, nullable=True)
    created_at = Column(String, nullable=True)
