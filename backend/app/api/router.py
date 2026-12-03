from fastapi import APIRouter

from app.api.routes import auth, users, resumes, jobs, evaluations, seeker, recruiter

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(resumes.router)
api_router.include_router(jobs.router)
api_router.include_router(evaluations.router)
api_router.include_router(seeker.router)
api_router.include_router(recruiter.router)
