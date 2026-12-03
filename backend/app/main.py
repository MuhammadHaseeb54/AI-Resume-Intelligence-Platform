from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router

from app.database.base import Base
from app.database.session import engine
from app.database.migrate import ensure_schema

from app.core.config import settings

# IMPORTANT MODEL IMPORTS
from app.models.user import User
from app.models.candidate import Candidate
from app.models.resume import Resume
from app.models.job import Job
from app.models.evaluation import Evaluation
from app.models.saved_job import SavedJob
from app.models.application import JobApplication

# CREATE TABLES & SAFELY ADD ANY MISSING COLUMNS WITHOUT RESETTING DATA
Base.metadata.create_all(bind=engine)
ensure_schema(engine)

app = FastAPI(
    title=settings.APP_NAME
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ROUTES
app.include_router(
    api_router,
    prefix="/api/v1"
)


@app.get("/")
def root():
    return {
        "message": "AI Resume Intelligence Platform API Running"
    }
