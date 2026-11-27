from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, Body
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.db_models import CandidateResume, JobDescription, MatchRecord, AuditLog
from app.models.schemas import MatchResponse, MatchWeightConfig, RequirementEvidence
from app.nlp.matching_engine import run_candidate_job_match

router = APIRouter(prefix="/matching", tags=["Matching"])

def build_match_response(m: MatchRecord) -> Dict[str, Any]:
    cand = m.candidate
    job = m.job
    return {
        "id": m.id,
        "candidate_id": m.candidate_id,
        "candidate_reference": cand.reference_id if cand else "ANON",
        "candidate_name": cand.candidate_name if cand else "Anonymous Candidate",
        "job_id": m.job_id,
        "job_title": job.title if job else "Engineering Role",
        "overall_score": m.overall_score,
        "alignment_category": m.alignment_category,
        "required_skill_score": m.required_skill_score,
        "preferred_skill_score": m.preferred_skill_score,
        "tfidf_score": m.tfidf_score,
        "semantic_score": m.semantic_score,
        "experience_score": m.experience_score,
        "matched_skills": m.matched_skills or [],
        "missing_skills": m.missing_skills or [],
        "transferable_skills": m.transferable_skills or [],
        "tfidf_top_terms": m.tfidf_top_terms or [],
        "requirement_evidence": m.requirement_evidence or [],
        "reviewer_status": m.reviewer_status,
        "reviewer_notes": m.reviewer_notes or "",
        "correction_reason": m.correction_reason or "",
        "reviewed_by": m.reviewed_by,
        "reviewed_at": m.reviewed_at,
        "created_at": m.created_at
    }

@router.post("/run/{job_id}", response_model=List[MatchResponse])
def run_job_matching(
    job_id: str,
    weights: Optional[MatchWeightConfig] = None,
    db: Session = Depends(get_db)
):
    """
    Executes 5-stage NLP matching across all candidates for the given job.
    Computes required skill coverage, preferred coverage, TF-IDF, sentence embeddings, and experience.
    """
    job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job description not found")

    candidates = db.query(CandidateResume).all()
    if not candidates:
        return []

    if weights is None:
        weights = MatchWeightConfig()

    job_dict = {
        "title": job.title,
        "raw_description": job.raw_description,
        "required_skills": job.required_skills or [],
        "preferred_skills": job.preferred_skills or [],
        "min_experience_years": job.min_experience_years
    }

    match_responses = []

    for cand in candidates:
        cand_dict = {
            "candidate_name": cand.candidate_name,
            "raw_text": cand.raw_text,
            "technical_skills": cand.extracted_entities.get("technical_skills", []),
            "experience_years": cand.extracted_entities.get("experience_years")
        }

        match_result = run_candidate_job_match(cand_dict, job_dict, weights)

        # Check existing match record
        existing = db.query(MatchRecord).filter(
            MatchRecord.candidate_id == cand.id,
            MatchRecord.job_id == job.id
        ).first()

        if existing:
            existing.overall_score = match_result["overall_score"]
            existing.alignment_category = match_result["alignment_category"]
            existing.required_skill_score = match_result["required_skill_score"]
            existing.preferred_skill_score = match_result["preferred_skill_score"]
            existing.tfidf_score = match_result["tfidf_score"]
            existing.semantic_score = match_result["semantic_score"]
            existing.experience_score = match_result["experience_score"]
            existing.matched_skills = match_result["matched_skills"]
            existing.missing_skills = match_result["missing_skills"]
            existing.transferable_skills = match_result["transferable_skills"]
            existing.tfidf_top_terms = match_result["tfidf_top_terms"]
            existing.requirement_evidence = match_result["requirement_evidence"]
            match_rec = existing
        else:
            match_rec = MatchRecord(
                candidate_id=cand.id,
                job_id=job.id,
                overall_score=match_result["overall_score"],
                alignment_category=match_result["alignment_category"],
                required_skill_score=match_result["required_skill_score"],
                preferred_skill_score=match_result["preferred_skill_score"],
                tfidf_score=match_result["tfidf_score"],
                semantic_score=match_result["semantic_score"],
                experience_score=match_result["experience_score"],
                matched_skills=match_result["matched_skills"],
                missing_skills=match_result["missing_skills"],
                transferable_skills=match_result["transferable_skills"],
                tfidf_top_terms=match_result["tfidf_top_terms"],
                requirement_evidence=match_result["requirement_evidence"]
            )
            db.add(match_rec)

        db.flush()
        match_responses.append(build_match_response(match_rec))

    # Audit log
    audit = AuditLog(
        action_type="MATCHING_RUN",
        entity_type="JobDescription",
        entity_id=job.id,
        reviewer="NLP Engine",
        new_state={"candidates_matched": len(candidates), "job_title": job.title},
        reason="NLP 5-stage matching computation executed"
    )
    db.add(audit)
    db.commit()

    # Sort by overall score descending
    match_responses.sort(key=lambda x: x["overall_score"], reverse=True)
    return match_responses

@router.get("/job/{job_id}", response_model=List[MatchResponse])
def get_job_matches(
    job_id: str,
    sort_by: str = Query("overall", enum=["overall", "required", "preferred", "tfidf", "semantic", "experience"]),
    status_filter: Optional[str] = None,
    category_filter: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Retrieves computed matches for a job with sorting and filtering options."""
    query = db.query(MatchRecord).filter(MatchRecord.job_id == job_id)

    if status_filter and status_filter.lower() != "all":
        query = query.filter(MatchRecord.reviewer_status.ilike(status_filter))

    if category_filter and category_filter.lower() != "all":
        query = query.filter(MatchRecord.alignment_category.ilike(f"%{category_filter}%"))

    matches = query.all()
    results = [build_match_response(m) for m in matches]

    sort_map = {
        "overall": "overall_score",
        "required": "required_skill_score",
        "preferred": "preferred_skill_score",
        "tfidf": "tfidf_score",
        "semantic": "semantic_score",
        "experience": "experience_score"
    }

    key = sort_map.get(sort_by, "overall_score")
    results.sort(key=lambda x: x[key], reverse=True)
    return results

@router.get("/{match_id}/explain")
def get_match_explanation(match_id: str, db: Session = Depends(get_db)):
    """Retrieves the 'Why this match?' explainable AI panel data."""
    match_rec = db.query(MatchRecord).filter(MatchRecord.id == match_id).first()
    if not match_rec:
        raise HTTPException(status_code=404, detail="Match record not found")

    return {
        "match_id": match_rec.id,
        "candidate_reference": match_rec.candidate.reference_id if match_rec.candidate else "ANON",
        "job_title": match_rec.job.title if match_rec.job else "Role",
        "overall_score": match_rec.overall_score,
        "alignment_category": match_rec.alignment_category,
        "score_components": {
            "required_skills": match_rec.required_skill_score,
            "preferred_skills": match_rec.preferred_skill_score,
            "lexical_tfidf": match_rec.tfidf_score,
            "semantic_embeddings": match_rec.semantic_score,
            "experience_duration": match_rec.experience_score
        },
        "top_contributing_lexical_terms": match_rec.tfidf_top_terms or [],
        "requirement_evidence": match_rec.requirement_evidence or [],
        "transferable_skills": match_rec.transferable_skills or [],
        "disclaimer": "This score is decision support. Lexical and semantic similarity indicate textual evidence, not guaranteed candidate competence. A human recruiter must review all evidence before scheduling or advancing candidates."
    }

@router.post("/compare")
def compare_candidates(
    payload: Dict[str, Any] = Body(...),
    db: Session = Depends(get_db)
):
    """Returns side-by-side comparison for multiple candidates against a job."""
    candidate_ids = payload.get("candidate_ids", [])
    job_id = payload.get("job_id")

    if not job_id or not candidate_ids:
        raise HTTPException(status_code=400, detail="job_id and candidate_ids are required")

    matches = db.query(MatchRecord).filter(
        MatchRecord.job_id == job_id,
        MatchRecord.candidate_id.in_(candidate_ids)
    ).all()

    return [build_match_response(m) for m in matches]
