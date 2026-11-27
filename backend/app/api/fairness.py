from typing import Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.db_models import JobDescription, CandidateResume, MatchRecord
from app.models.schemas import JobLinterResult, ProxyVariableAnalysis, AttributeStrippingResult
from app.nlp.bias_auditor import bias_auditor
from app.nlp.matching_engine import run_candidate_job_match

router = APIRouter(prefix="/fairness", tags=["Fairness & Bias Auditing"])

@router.post("/lint-jd", response_model=JobLinterResult)
def lint_job_text(payload: Dict[str, str] = Body(...)):
    """Audits job description text for exclusionary wording, bias proxies, or aggressive tone."""
    text = payload.get("text", "")
    if not text.strip():
        return {
            "inclusivity_score": 100.0,
            "flags": [],
            "summary": "No text provided for auditing."
        }
    return bias_auditor.lint_job_description(text)

@router.get("/candidate-proxies/{candidate_id}", response_model=ProxyVariableAnalysis)
def get_candidate_proxy_analysis(candidate_id: str, db: Session = Depends(get_db)):
    """Audits candidate resume for proxy variables (e.g. graduation year, address, degree inflation)."""
    candidate = db.query(CandidateResume).filter(CandidateResume.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    return bias_auditor.inspect_proxy_risks(candidate.raw_text, candidate.extracted_entities or {})

@router.post("/simulate-stripping", response_model=AttributeStrippingResult)
def simulate_stripping(
    payload: Dict[str, str] = Body(...),
    db: Session = Depends(get_db)
):
    """
    Demonstrates algorithm fairness by testing score invariance when
    all non-essential personal identifiers (name, contact info, location) are removed.
    """
    candidate_id = payload.get("candidate_id")
    job_id = payload.get("job_id")

    if not candidate_id or not job_id:
        raise HTTPException(status_code=400, detail="candidate_id and job_id are required")

    candidate = db.query(CandidateResume).filter(CandidateResume.id == candidate_id).first()
    job = db.query(JobDescription).filter(JobDescription.id == job_id).first()

    if not candidate or not job:
        raise HTTPException(status_code=404, detail="Candidate or Job not found")

    candidate_dict = {
        "candidate_name": candidate.candidate_name,
        "raw_text": candidate.raw_text,
        "technical_skills": candidate.extracted_entities.get("technical_skills", []),
        "experience_years": candidate.extracted_entities.get("experience_years")
    }

    job_dict = {
        "title": job.title,
        "raw_description": job.raw_description,
        "required_skills": job.required_skills or [],
        "preferred_skills": job.preferred_skills or [],
        "min_experience_years": job.min_experience_years
    }

    return bias_auditor.simulate_attribute_stripping(candidate_dict, job_dict, run_candidate_job_match)

@router.get("/overview")
def get_fairness_overview(db: Session = Depends(get_db)):
    """Fairness & Responsible AI dashboard overview metrics."""
    jobs = db.query(JobDescription).all()
    candidates = db.query(CandidateResume).all()
    matches = db.query(MatchRecord).all()

    avg_inclusivity = 0.0
    if jobs:
        avg_inclusivity = round(sum(j.inclusivity_score for j in jobs) / len(jobs), 1)

    flagged_reviews = [m for m in matches if m.reviewer_status == "Needs Clarification"]
    reviewed_count = [m for m in matches if m.reviewer_status == "Reviewed"]

    uncertain_candidates = [
        c for c in candidates if len(c.uncertain_fields or []) > 0
    ]

    return {
        "total_jobs_audited": len(jobs),
        "average_job_inclusivity_score": avg_inclusivity,
        "human_review_required_items": len(flagged_reviews),
        "human_reviewed_items": len(reviewed_count),
        "candidates_with_uncertain_fields": len(uncertain_candidates),
        "feature_contributions": [
            {"feature": "Required Technical Skills", "weight": "40%", "status": "Job-relevant verified evidence"},
            {"feature": "Preferred Technical Skills", "weight": "15%", "status": "Job-relevant verified evidence"},
            {"feature": "Sentence Embeddings (Context)", "weight": "20%", "status": "Semantic concept alignment"},
            {"feature": "TF-IDF Lexical Match", "weight": "15%", "status": "Direct term overlap"},
            {"feature": "Experience Duration", "weight": "10%", "status": "Historical track record"},
            {"feature": "Protected Demographics (Gender, Race, Age, Religion)", "weight": "0%", "status": "STRICTLY EXCLUDED"}
        ],
        "demographic_fairness_status": "Fairness not assessed on protected groups — insufficient and inappropriate data. FairMatch AI does not infer protected attributes from resumes.",
        "responsible_ai_commitments": [
            "AI assists; humans decide.",
            "Zero demographic inference from names or text.",
            "No automatic rejection without human recruiter review.",
            "Transparent scoring formulas with explainable evidence snippets.",
            "Right to rectify parsed entities and right to complete data deletion."
        ]
    }
