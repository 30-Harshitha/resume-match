import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.db_models import MatchRecord, AuditLog
from app.models.schemas import ReviewUpdateRequest, MatchResponse
from app.api.matching import build_match_response

router = APIRouter(prefix="/review", tags=["Human Review Workflow"])

@router.post("/{match_id}", response_model=MatchResponse)
def update_review(
    match_id: str,
    payload: ReviewUpdateRequest,
    db: Session = Depends(get_db)
):
    """
    Submits human recruiter review, status update, reviewer notes,
    and records an immutable audit entry.
    """
    match_rec = db.query(MatchRecord).filter(MatchRecord.id == match_id).first()
    if not match_rec:
        raise HTTPException(status_code=404, detail="Match record not found")

    prev_status = match_rec.reviewer_status
    prev_notes = match_rec.reviewer_notes

    match_rec.reviewer_status = payload.reviewer_status
    if payload.reviewer_notes is not None:
        match_rec.reviewer_notes = payload.reviewer_notes
    if payload.correction_reason:
        match_rec.correction_reason = payload.correction_reason
    match_rec.reviewed_by = payload.reviewer_name or "Human Recruiter"
    match_rec.reviewed_at = datetime.datetime.utcnow()

    # If recruiter updated individual requirement confirmations
    if payload.requirement_confirmations:
        current_evidence = list(match_rec.requirement_evidence or [])
        for item in current_evidence:
            req_name = item.get("requirement")
            if req_name in payload.requirement_confirmations:
                item["recruiter_confirmed"] = payload.requirement_confirmations[req_name]
        match_rec.requirement_evidence = current_evidence

    # Immutable audit log
    audit = AuditLog(
        action_type="HUMAN_REVIEW_UPDATE",
        entity_type="MatchRecord",
        entity_id=match_rec.id,
        reviewer=match_rec.reviewed_by,
        previous_state={"status": prev_status, "notes": prev_notes},
        new_state={"status": match_rec.reviewer_status, "notes": match_rec.reviewer_notes},
        reason=payload.correction_reason or f"Status changed to {match_rec.reviewer_status}"
    )
    db.add(audit)
    db.commit()
    db.refresh(match_rec)

    return build_match_response(match_rec)
