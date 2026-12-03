from sqlalchemy import Column, Integer, ForeignKey, Float, Text, String
from app.database.base import Base


class Evaluation(Base):
    __tablename__ = "evaluations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"))
    job_id = Column(Integer, ForeignKey("jobs.id"))
    score = Column(Float)
    explanation = Column(Text)
    role_context = Column(String, nullable=True)
    details_json = Column(Text, nullable=True)
    created_at = Column(String, nullable=True)
