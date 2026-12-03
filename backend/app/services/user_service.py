from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.user import User
from app.core.security import hash_password


def create_user(db: Session, full_name: str, email: str, password: str):
    existing = db.query(User).filter(User.email == email.strip().lower()).first()
    if existing:
        raise HTTPException(status_code=400, detail="User with this email already exists")

    user = User(
        full_name=full_name.strip(),
        email=email.strip().lower(),
        password_hash=hash_password(password),
        role="recruiter"
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user
