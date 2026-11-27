from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base, SessionLocal
from app.models.db_models import CandidateResume
from app.api.resumes import router as resumes_router
from app.api.jobs import router as jobs_router
from app.api.matching import router as matching_router
from app.api.fairness import router as fairness_router
from app.api.review import router as review_router
from app.api.audit import router as audit_router
from app.api.demo import router as demo_router, reset_and_seed_demo_data

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB tables
    Base.metadata.create_all(bind=engine)
    
    # Check if empty; if so, automatically seed demo data
    db = SessionLocal()
    try:
        cand_count = db.query(CandidateResume).count()
        if cand_count == 0:
            print("Database empty. Initializing synthetic demo records...")
            reset_and_seed_demo_data(db)
            print("Demo data initialized successfully.")
    except Exception as e:
        print(f"Startup seed notice: {e}")
    finally:
        db.close()
        
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Responsible Resume Screening & Job-Matching Engine with Explainable NLP & Bias Auditing",
    version=settings.VERSION,
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(resumes_router, prefix=settings.API_V1_STR)
app.include_router(jobs_router, prefix=settings.API_V1_STR)
app.include_router(matching_router, prefix=settings.API_V1_STR)
app.include_router(fairness_router, prefix=settings.API_V1_STR)
app.include_router(review_router, prefix=settings.API_V1_STR)
app.include_router(audit_router, prefix=settings.API_V1_STR)
app.include_router(demo_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "name": settings.PROJECT_NAME,
        "tagline": settings.TAGLINE,
        "version": settings.VERSION,
        "docs_url": "/docs",
        "status": "active"
    }

@app.get("/health")
def health():
    return {"status": "healthy", "service": "fairmatch-backend"}
