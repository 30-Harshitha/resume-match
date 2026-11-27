import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.db_models import CandidateResume, MatchRecord, AuditLog
from app.models.schemas import CandidateResponse, CandidateCreateText, CandidateUpdateEntities
from app.nlp.parser import extract_and_normalize_document, normalize_text, DocumentParseError
from app.nlp.ner_extractor import ner_pipeline

router = APIRouter(prefix="/resumes", tags=["Resumes"])

@router.get("", response_model=List[CandidateResponse])
def list_resumes(db: Session = Depends(get_db)):
    """List all candidate resumes with extracted entities."""
    return db.query(CandidateResume).order_by(CandidateResume.created_at.desc()).all()

@router.get("/{candidate_id}", response_model=CandidateResponse)
def get_resume(candidate_id: str, db: Session = Depends(get_db)):
    """Get single resume details by ID."""
    candidate = db.query(CandidateResume).filter(CandidateResume.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate resume not found")
    return candidate

@router.post("/paste", response_model=CandidateResponse)
def create_from_paste(
    payload: CandidateCreateText,
    db: Session = Depends(get_db)
):
    """Parses pasted resume text, runs NER, and saves candidate record."""
    if len(payload.text.strip()) < 20:
        raise HTTPException(status_code=400, detail="Resume text is too short (min 20 characters)")

    normalized = normalize_text(payload.text)
    entities = ner_pipeline.extract(normalized)

    # Generate anonymized reference ID
    count = db.query(CandidateResume).count() + 1
    ref_id = f"CAND-{800 + count}"

    candidate = CandidateResume(
        id=f"cand_{uuid.uuid4().hex[:8]}",
        reference_id=ref_id,
        candidate_name=payload.candidate_name or f"Candidate {ref_id}",
        email=payload.email,
        filename=payload.filename or "pasted_resume.txt",
        file_type="paste",
        raw_text=payload.text,
        normalized_text=normalized,
        extracted_entities=entities,
        uncertain_fields=entities.get("uncertain_fields", []),
        extraction_confidence=entities.get("extraction_confidence", 0.85),
        is_synthetic=True
    )

    db.add(candidate)
    
    # Audit log
    audit = AuditLog(
        action_type="RESUME_INGESTION",
        entity_type="CandidateResume",
        entity_id=candidate.id,
        reviewer="System (Ingestion Pipeline)",
        new_state={"reference_id": ref_id, "skills_count": len(entities.get("technical_skills", []))},
        reason="Pasted resume text ingestion and NER extraction"
    )
    db.add(audit)
    db.commit()
    db.refresh(candidate)

    return candidate

@router.post("/upload", response_model=List[CandidateResponse])
async def upload_resumes(
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db)
):
    """Batch upload PDF, DOCX, or TXT resumes."""
    created_candidates = []

    for file in files:
        contents = await file.read()
        if len(contents) > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail=f"File {file.filename} exceeds 5MB size limit")

        try:
            raw_text, normalized = extract_and_normalize_document(contents, file.filename)
        except DocumentParseError as e:
            raise HTTPException(status_code=400, detail=f"Error parsing '{file.filename}': {str(e)}")

        entities = ner_pipeline.extract(normalized)

        count = db.query(CandidateResume).count() + 1
        ref_id = f"CAND-{800 + count}"
        ext = file.filename.split('.')[-1].lower() if '.' in file.filename else 'txt'

        candidate = CandidateResume(
            id=f"cand_{uuid.uuid4().hex[:8]}",
            reference_id=ref_id,
            candidate_name=f"Candidate {ref_id}",
            filename=file.filename,
            file_type=ext,
            raw_text=raw_text,
            normalized_text=normalized,
            extracted_entities=entities,
            uncertain_fields=entities.get("uncertain_fields", []),
            extraction_confidence=entities.get("extraction_confidence", 0.85),
            is_synthetic=False
        )

        db.add(candidate)
        
        audit = AuditLog(
            action_type="RESUME_UPLOAD",
            entity_type="CandidateResume",
            entity_id=candidate.id,
            reviewer="System (Upload Pipeline)",
            new_state={"filename": file.filename, "file_type": ext, "skills_found": len(entities.get("technical_skills", []))},
            reason="Uploaded document parsed and processed"
        )
        db.add(audit)
        created_candidates.append(candidate)

    db.commit()
    for c in created_candidates:
        db.refresh(c)

    return created_candidates

@router.put("/{candidate_id}/entities", response_model=CandidateResponse)
def update_candidate_entities(
    candidate_id: str,
    payload: CandidateUpdateEntities,
    db: Session = Depends(get_db)
):
    """Allows human recruiter to correct or augment extracted skills/fields."""
    candidate = db.query(CandidateResume).filter(CandidateResume.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    prev_entities = dict(candidate.extracted_entities or {})
    current_entities = dict(prev_entities)

    if payload.technical_skills is not None:
        current_entities["technical_skills"] = sorted(list(set(payload.technical_skills)))
    if payload.programming_languages is not None:
        current_entities["programming_languages"] = sorted(list(set(payload.programming_languages)))
    if payload.frameworks is not None:
        current_entities["frameworks"] = sorted(list(set(payload.frameworks)))
    if payload.certifications is not None:
        current_entities["certifications"] = payload.certifications
    if payload.experience_years is not None:
        current_entities["experience_years"] = payload.experience_years

    candidate.extracted_entities = current_entities

    # Log human correction
    audit = AuditLog(
        action_type="HUMAN_ENTITY_CORRECTION",
        entity_type="CandidateResume",
        entity_id=candidate.id,
        reviewer="Human Recruiter",
        previous_state=prev_entities,
        new_state=current_entities,
        reason=payload.correction_reason or "Manual recruiter entity adjustment"
    )
    db.add(audit)
    db.commit()
    db.refresh(candidate)

    return candidate

@router.delete("/{candidate_id}")
def delete_resume(candidate_id: str, db: Session = Depends(get_db)):
    """Deletes resume and removes all associated extracted data."""
    candidate = db.query(CandidateResume).filter(CandidateResume.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    ref_id = candidate.reference_id
    db.delete(candidate)
    
    audit = AuditLog(
        action_type="RESUME_DELETION",
        entity_type="CandidateResume",
        entity_id=candidate_id,
        reviewer="Human Recruiter",
        previous_state={"reference_id": ref_id},
        reason="Candidate data deletion requested"
    )
    db.add(audit)
    db.commit()

    return {"message": f"Candidate {ref_id} successfully deleted"}
