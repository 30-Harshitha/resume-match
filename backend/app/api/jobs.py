import uuid
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.db_models import JobDescription, AuditLog
from app.models.schemas import JobCreate, JobUpdate, JobResponse, JobLinterResult
from app.nlp.bias_auditor import bias_auditor
from app.nlp.ner_extractor import ner_pipeline

router = APIRouter(prefix="/jobs", tags=["Jobs"])

@router.get("", response_model=List[JobResponse])
def list_jobs(db: Session = Depends(get_db)):
    """List all job descriptions."""
    return db.query(JobDescription).order_by(JobDescription.created_at.desc()).all()

@router.get("/{job_id}", response_model=JobResponse)
def get_job(job_id: str, db: Session = Depends(get_db)):
    """Get single job description."""
    job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job description not found")
    return job

@router.post("", response_model=JobResponse)
def create_job(payload: JobCreate, db: Session = Depends(get_db)):
    """Creates a job description, running real-time inclusivity audit."""
    lint_res = bias_auditor.lint_job_description(payload.raw_description)

    # Auto-extract skills if not provided
    req_skills = payload.required_skills
    if not req_skills:
        extracted = ner_pipeline.extract(payload.raw_description)
        req_skills = extracted.get("technical_skills", [])[:6]

    job = JobDescription(
        id=f"job_{uuid.uuid4().hex[:8]}",
        title=payload.title,
        department=payload.department,
        experience_level=payload.experience_level,
        min_experience_years=payload.min_experience_years,
        raw_description=payload.raw_description,
        required_skills=req_skills,
        preferred_skills=payload.preferred_skills,
        optional_certifications=payload.optional_certifications,
        inclusivity_score=lint_res["inclusivity_score"],
        exclusionary_flags=lint_res["flags"]
    )

    db.add(job)
    
    audit = AuditLog(
        action_type="JOB_CREATED",
        entity_type="JobDescription",
        entity_id=job.id,
        reviewer="Recruiter",
        new_state={"title": job.title, "inclusivity_score": job.inclusivity_score},
        reason="New job description created"
    )
    db.add(audit)
    db.commit()
    db.refresh(job)

    return job

@router.put("/{job_id}", response_model=JobResponse)
def update_job(job_id: str, payload: JobUpdate, db: Session = Depends(get_db)):
    """Updates job description and re-evaluates inclusivity."""
    job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job description not found")

    prev_state = {"title": job.title, "required_skills": job.required_skills}

    if payload.title is not None:
        job.title = payload.title
    if payload.department is not None:
        job.department = payload.department
    if payload.experience_level is not None:
        job.experience_level = payload.experience_level
    if payload.min_experience_years is not None:
        job.min_experience_years = payload.min_experience_years
    if payload.raw_description is not None:
        job.raw_description = payload.raw_description
        lint_res = bias_auditor.lint_job_description(payload.raw_description)
        job.inclusivity_score = lint_res["inclusivity_score"]
        job.exclusionary_flags = lint_res["flags"]
    if payload.required_skills is not None:
        job.required_skills = payload.required_skills
    if payload.preferred_skills is not None:
        job.preferred_skills = payload.preferred_skills
    if payload.optional_certifications is not None:
        job.optional_certifications = payload.optional_certifications

    audit = AuditLog(
        action_type="JOB_UPDATED",
        entity_type="JobDescription",
        entity_id=job.id,
        reviewer="Recruiter",
        previous_state=prev_state,
        new_state={"title": job.title, "required_skills": job.required_skills},
        reason="Recruiter modified job requirements or description"
    )
    db.add(audit)
    db.commit()
    db.refresh(job)

    return job

@router.delete("/{job_id}")
def delete_job(job_id: str, db: Session = Depends(get_db)):
    """Deletes job description and associated matches."""
    job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job description not found")

    title = job.title
    db.delete(job)
    
    audit = AuditLog(
        action_type="JOB_DELETED",
        entity_type="JobDescription",
        entity_id=job_id,
        reviewer="Recruiter",
        previous_state={"title": title},
        reason="Job description deleted"
    )
    db.add(audit)
    db.commit()

    return {"message": f"Job '{title}' deleted"}

@router.post("/extract-skills")
def extract_skills_from_text(payload: Dict[str, str] = Body(...)):
    """Extracts skills and lints draft job description text."""
    text = payload.get("text", "")
    if not text.strip():
        return {"skills": [], "lint": {"inclusivity_score": 100, "flags": [], "summary": "Empty text"}}

    extracted = ner_pipeline.extract(text)
    lint_res = bias_auditor.lint_job_description(text)

    return {
        "extracted_skills": extracted.get("technical_skills", []),
        "tools": extracted.get("tools_and_platforms", []),
        "lint": lint_res
    }
