from sqlalchemy import Column, Integer, String, Text
from app.database.base import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False, default="job_seeker")
    company_name = Column(String, nullable=True)
    designation = Column(String, nullable=True)
    bio = Column(Text, nullable=True)
