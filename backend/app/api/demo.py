from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings
from app.models.db_models import CandidateResume, JobDescription, MatchRecord, AuditLog
from app.nlp.parser import normalize_text
from app.nlp.ner_extractor import ner_pipeline
from app.nlp.bias_auditor import bias_auditor
from app.nlp.matching_engine import run_candidate_job_match
from app.data.synthetic_generator import CANDIDATES_DATA, JOBS_DATA, generate_sample_files

router = APIRouter(prefix="/demo", tags=["Demo Data & Seeding"])

SAMPLE_FILES_DIR = settings.UPLOAD_PATH.parent / "sample_resumes"

@router.post("/reset-seed")
def reset_and_seed_demo_data(db: Session = Depends(get_db)):
    """
    Clears current tables and seeds 5 realistic synthetic candidate profiles,
    3 sample job descriptions, and computes initial explainable match records.
    """
    # 1. Clear existing records
    db.query(MatchRecord).delete()
    db.query(CandidateResume).delete()
    db.query(JobDescription).delete()
    db.query(AuditLog).delete()
    db.commit()

    # Generate sample files on disk for user download
    generate_sample_files(SAMPLE_FILES_DIR)

    # 2. Seed Candidates
    seeded_candidates = []
    for cand_info in CANDIDATES_DATA:
        normalized = normalize_text(cand_info["text"])
        entities = ner_pipeline.extract(normalized)

        cand = CandidateResume(
            id=f"cand_{cand_info['reference_id'].lower().replace('-', '_')}",
            reference_id=cand_info["reference_id"],
            candidate_name=cand_info["candidate_name"],
            email=cand_info["email"],
            filename=cand_info["filename"],
            file_type=cand_info["file_type"],
            raw_text=cand_info["text"],
            normalized_text=normalized,
            extracted_entities=entities,
            uncertain_fields=entities.get("uncertain_fields", []),
            extraction_confidence=entities.get("extraction_confidence", 0.90),
            is_synthetic=True
        )
        db.add(cand)
        seeded_candidates.append(cand)
    db.commit()

    # 3. Seed Jobs
    seeded_jobs = []
    for job_info in JOBS_DATA:
        lint_res = bias_auditor.lint_job_description(job_info["raw_description"])
        
        job = JobDescription(
            id=job_info["id"],
            title=job_info["title"],
            department=job_info["department"],
            experience_level=job_info["experience_level"],
            min_experience_years=job_info["min_experience_years"],
            raw_description=job_info["raw_description"],
            required_skills=job_info["required_skills"],
            preferred_skills=job_info["preferred_skills"],
            optional_certifications=job_info.get("optional_certifications", []),
            inclusivity_score=lint_res["inclusivity_score"],
            exclusionary_flags=lint_res["flags"]
        )
        db.add(job)
        seeded_jobs.append(job)
    db.commit()

    # 4. Generate Match Records
    total_matches = 0
    for job in seeded_jobs:
        job_dict = {
            "title": job.title,
            "raw_description": job.raw_description,
            "required_skills": job.required_skills,
            "preferred_skills": job.preferred_skills,
            "min_experience_years": job.min_experience_years
        }

        for cand in seeded_candidates:
            cand_dict = {
                "candidate_name": cand.candidate_name,
                "raw_text": cand.raw_text,
                "technical_skills": cand.extracted_entities.get("technical_skills", []),
                "experience_years": cand.extracted_entities.get("experience_years")
            }

            match_res = run_candidate_job_match(cand_dict, job_dict)

            # Assign realistic initial human review status for demonstration
            if cand.reference_id == "CAND-801" and job.id == "job_fullstack":
                rev_status = "Reviewed"
                notes = "Confirmed strong direct experience in FastAPI and React. Proceeding to human recruiter screening."
            elif cand.reference_id == "CAND-802" and job.id == "job_fullstack":
                rev_status = "Needs Clarification"
                notes = "Semantic alignment high for microservices & REST APIs in Go. Need to clarify candidate comfort with Python/FastAPI."
            elif cand.reference_id == "CAND-804":
                rev_status = "Reviewed"
                notes = "Bootcamp graduate with outstanding portfolio evidence. Skill coverage confirmed."
            else:
                rev_status = "Pending"
                notes = ""

            match_rec = MatchRecord(
                candidate_id=cand.id,
                job_id=job.id,
                overall_score=match_res["overall_score"],
                alignment_category=match_res["alignment_category"],
                required_skill_score=match_res["required_skill_score"],
                preferred_skill_score=match_res["preferred_skill_score"],
                tfidf_score=match_res["tfidf_score"],
                semantic_score=match_res["semantic_score"],
                experience_score=match_res["experience_score"],
                matched_skills=match_res["matched_skills"],
                missing_skills=match_res["missing_skills"],
                transferable_skills=match_res["transferable_skills"],
                tfidf_top_terms=match_res["tfidf_top_terms"],
                requirement_evidence=match_res["requirement_evidence"],
                reviewer_status=rev_status,
                reviewer_notes=notes
            )
            db.add(match_rec)
            total_matches += 1

    # 5. Add Seed Audit Log
    audit = AuditLog(
        action_type="DEMO_DATA_SEEDED",
        entity_type="System",
        entity_id="init_seed",
        reviewer="System Setup",
        new_state={
            "candidates_count": len(seeded_candidates),
            "jobs_count": len(seeded_jobs),
            "matches_count": total_matches
        },
        reason="Initial synthetic benchmark dataset seeded successfully"
    )
    db.add(audit)
    db.commit()

    return {
        "status": "success",
        "message": "Demo data successfully seeded",
        "candidates_seeded": len(seeded_candidates),
        "jobs_seeded": len(seeded_jobs),
        "matches_generated": total_matches,
        "sample_files_available": [c["filename"] for c in CANDIDATES_DATA]
    }

@router.get("/sample-files/{filename}")
def download_sample_file(filename: str):
    """Download a synthetic sample resume for testing file upload functionality."""
    file_path = SAMPLE_FILES_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Sample file not found")
    return FileResponse(path=file_path, filename=filename)
