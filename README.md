# ResuMind AI — Resume Intelligence Platform

An explainable, role-separated full-stack resume evaluation and hiring intelligence platform built with **Next.js 14**, **Tailwind CSS**, **Framer Motion**, and **FastAPI**.

- **Repository:** https://github.com/MuhammadHaseeb54/AI-Resume-Intelligence-Platform
- **Live Demo:** `[Add your deployed Vercel URL here]`

---

## Overview

**ResuMind AI** replaces opaque keyword filters with structured resume parsing and a transparent **5-axis evaluation rubric** tailored for two strictly isolated user roles:

- **Job Seekers** can manage resumes, evaluate their fit against both published platform roles and **any external/custom Job Description**, save jobs, apply, and review skill-gap diagnostics.
- **Recruiters** can publish job postings, review authorized applicant resumes, generate candidate evaluations with interview prompts, and explore hiring analytics.

---

## Key Features

### Authentication & Role-Based Access Control (RBAC)
- Separate **Job Seeker** and **Recruiter** registration flows with permanent role enforcement across frontend routes and FastAPI dependencies.
- JWT access tokens + refresh token rotation (`POST /api/v1/auth/register`, `/login`, `/refresh`) with `bcrypt` password hashing.

### Job Seeker Mode
- **Resume Upload & Management**: Upload `.pdf`, `.docx`, `.txt`, or paste plain text with structured extraction of skills, years of experience, seniority tier, education, projects, and work history.
- **Custom Job Fit Checker**: Pick a saved resume or upload/paste a new one and evaluate it against any **unlisted/external Job Description** privately (excluded from public job boards).
- **Browse & Saved Jobs**: Search and filter published jobs by keyword or experience level, bookmark interesting roles, check compatibility before applying, and submit applications with cover notes.
- **My Applications & Evaluation Results**: Track application statuses and inspect full 13-section compatibility reports.

### Recruiter Mode
- **Job Postings Management**: Create, update, publish/unpublish, and delete job openings with explicit or auto-parsed required/preferred skills and experience requirements.
- **3-Step Candidate Evaluation Workflow**: Pair an authorized candidate resume with a job posting and run structured scoring with a live scan progress indicator.
- **Explainable 5-Axis Rubric & Interview Prep**: Weighted scoring across Required Skills, Relevant Experience, Project Relevance, Education Fit, and Preferred Skills, plus semantic alignment, matched/missing skill badges, and tailored interview questions.
- **Analytics & Insights**: Score trends across evaluations, match distribution (`Strong`, `Moderate`, `Low`), rubric dimension averages, recurring matched/missing skills, and job-wise comparisons.

---

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, Tailwind CSS, Framer Motion, Axios, Lucide React, Sonner
- **Backend**: FastAPI, Uvicorn, SQLAlchemy, Pydantic Settings, Python-JOSE, Passlib (`bcrypt`), `pypdf`, `python-docx`, `scikit-learn`, Sentence Transformers *(with lightweight `DISABLE_TORCH=1` fallback)*
- **Database**: PostgreSQL (with automatic local SQLite fallback via `backend/app/database/session.py`)

---

## Project Structure

```text
AI-Resume-Intelligence-Platform/
├── backend/
│   ├── app/
│   │   ├── ai_engine/      # Parser, embeddings, 5-axis scorer, explainability, interview generator
│   │   ├── api/routes/     # Auth, users, resumes, jobs, evaluations, seeker, recruiter routes
│   │   ├── core/           # Config, JWT security, RBAC dependencies
│   │   ├── database/       # Engine session & safe schema migration helpers
│   │   ├── models/         # SQLAlchemy models (User, Candidate, Resume, Job, Evaluation, etc.)
│   │   ├── schemas/        # Pydantic request/response schemas
│   │   ├── services/       # Business logic & DB persistence services
│   │   └── main.py         # FastAPI app entrypoint & CORS setup
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── app/                # Next.js App Router layout, global styles, workspace router
│   ├── components/         # AuthView, Sidebar, Navbar, EvaluationPanel, UI & cursor effects
│   │   └── views/          # Dashboard, BrowseJobs, CustomEvaluate, Analysis, EvaluationDetails, etc.
│   ├── lib/                # Axios client with token refresh interceptor & AuthProvider context
│   └── package.json
├── test/                   # Backend API & engine tests
└── docker-compose.yml
```

---

## Local Setup

### 1. Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

API docs will be available at `http://127.0.0.1:8000/docs`.

> If no PostgreSQL server is reachable on `DATABASE_URL`, the backend automatically uses a local `backend/resume_db.sqlite3` database.

### 2. Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Environment Variables

### Backend (`backend/.env` or Cloud Service Env)
| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string (or SQLite fallback locally) | `postgresql+psycopg2://postgres:postgres@host:5432/resume_db` |
| `JWT_SECRET_KEY` | Secret key used to sign JWT tokens | Strong random string in production |
| `DEBUG` | Debug flag (`True` / `False`) | `False` in production |
| `DISABLE_TORCH` | Set `1` to use lightweight similarity without loading PyTorch | `1` *(recommended on free tiers)* |

### Frontend (`frontend/.env.local` or Vercel Env)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Base URL of the FastAPI `/api/v1` router | `https://your-backend.onrender.com/api/v1` |

---

## Deployment (GitHub + Vercel + Render)

1. **Backend (`backend/`)**: Deploy as a Python Web Service on **Render** (or Railway) with a managed PostgreSQL database (`Root Directory: backend`, `Start Command: uvicorn app.main:app --host 0.0.0.0 --port $PORT`).
2. **Frontend (`frontend/`)**: Import this repository in **Vercel**, set `Root Directory` to `frontend`, add `NEXT_PUBLIC_API_URL=https://<your-backend-domain>/api/v1`, and deploy.
