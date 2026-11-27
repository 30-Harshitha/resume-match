import datetime
import uuid
from sqlalchemy import Column, String, Text, Float, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base

def generate_id(prefix=""):
    return f"{prefix}{uuid.uuid4().hex[:8]}"

class CandidateResume(Base):
    __tablename__ = "candidate_resumes"

    id = Column(String(50), primary_key=True, default=lambda: generate_id("cand_"))
    reference_id = Column(String(50), unique=True, index=True)
    candidate_name = Column(String(100), default="Anonymous Candidate")
    email = Column(String(150), nullable=True)
    filename = Column(String(255), default="pasted_text.txt")
    file_type = Column(String(20), default="txt")
    raw_text = Column(Text, nullable=False)
    normalized_text = Column(Text, nullable=False)
    
    # Extracted data
    extracted_entities = Column(JSON, default=dict)
    uncertain_fields = Column(JSON, default=list)
    extraction_confidence = Column(Float, default=0.85)
    is_synthetic = Column(Boolean, default=True)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    # Relationships
    matches = relationship("MatchRecord", back_populates="candidate", cascade="all, delete-orphan")


class JobDescription(Base):
    __tablename__ = "job_descriptions"

    id = Column(String(50), primary_key=True, default=lambda: generate_id("job_"))
    title = Column(String(150), nullable=False, index=True)
    department = Column(String(100), default="Engineering")
    experience_level = Column(String(50), default="Mid-Senior")
    min_experience_years = Column(Float, default=3.0)
    raw_description = Column(Text, nullable=False)
    
    # Skills and requirements
    required_skills = Column(JSON, default=list)
    preferred_skills = Column(JSON, default=list)
    optional_certifications = Column(JSON, default=list)
    
    # Inclusivity audit
    inclusivity_score = Column(Float, default=100.0)
    exclusionary_flags = Column(JSON, default=list)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    # Relationships
    matches = relationship("MatchRecord", back_populates="job", cascade="all, delete-orphan")


class MatchRecord(Base):
    __tablename__ = "match_records"

    id = Column(String(50), primary_key=True, default=lambda: generate_id("match_"))
    candidate_id = Column(String(50), ForeignKey("candidate_resumes.id", ondelete="CASCADE"), nullable=False)
    job_id = Column(String(50), ForeignKey("job_descriptions.id", ondelete="CASCADE"), nullable=False)
    
    # Transparent score breakdown (0 - 100)
    overall_score = Column(Float, default=0.0)
    alignment_category = Column(String(50), default="More information needed")
    
    required_skill_score = Column(Float, default=0.0)
    preferred_skill_score = Column(Float, default=0.0)
    tfidf_score = Column(Float, default=0.0)
    semantic_score = Column(Float, default=0.0)
    experience_score = Column(Float, default=0.0)
    
    # Detailed evidence
    matched_skills = Column(JSON, default=list)
    missing_skills = Column(JSON, default=list)
    transferable_skills = Column(JSON, default=list)
    tfidf_top_terms = Column(JSON, default=list)
    requirement_evidence = Column(JSON, default=list)
    
    # Human-in-the-loop review
    reviewer_status = Column(String(30), default="Pending") # Pending, Reviewed, Needs Clarification
    reviewer_notes = Column(Text, default="")
    correction_reason = Column(Text, default="")
    reviewed_by = Column(String(100), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    # Relationships
    candidate = relationship("CandidateResume", back_populates="matches")
    job = relationship("JobDescription", back_populates="matches")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String(50), primary_key=True, default=lambda: generate_id("audit_"))
    action_type = Column(String(50), nullable=False)
    entity_type = Column(String(50), nullable=False)
    entity_id = Column(String(50), nullable=False)
    reviewer = Column(String(100), default="Human Reviewer")
    previous_state = Column(JSON, nullable=True)
    new_state = Column(JSON, nullable=True)
    reason = Column(Text, default="")
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
