import datetime
from typing import Optional, Any
from pydantic import BaseModel, Field, ConfigDict

# Entity schemas
class ExtractedEntities(BaseModel):
    technical_skills: list[str] = []
    programming_languages: list[str] = []
    frameworks: list[str] = []
    tools_and_platforms: list[str] = []
    education: list[dict[str, Any]] = []
    certifications: list[str] = []
    job_titles: list[str] = []
    experience_years: Optional[float] = None
    entity_spans: list[dict[str, Any]] = []

class CandidateBase(BaseModel):
    candidate_name: Optional[str] = "Anonymous Candidate"
    email: Optional[str] = None

class CandidateCreateText(BaseModel):
    text: str
    filename: Optional[str] = "pasted_resume.txt"
    candidate_name: Optional[str] = "Anonymous Candidate"
    email: Optional[str] = None

class CandidateUpdateEntities(BaseModel):
    technical_skills: Optional[list[str]] = None
    programming_languages: Optional[list[str]] = None
    frameworks: Optional[list[str]] = None
    certifications: Optional[list[str]] = None
    experience_years: Optional[float] = None
    correction_reason: Optional[str] = "Recruiter manual update"

class CandidateResponse(BaseModel):
    id: str
    reference_id: str
    candidate_name: str
    email: Optional[str]
    filename: str
    file_type: str
    raw_text: str
    normalized_text: str
    extracted_entities: dict[str, Any]
    uncertain_fields: list[str]
    extraction_confidence: float
    is_synthetic: bool
    created_at: datetime.datetime
    updated_at: datetime.datetime

    model_config = ConfigDict(from_attributes=True)

# Job schemas
class JobCreate(BaseModel):
    title: str
    department: str = "Engineering"
    experience_level: str = "Mid-Senior"
    min_experience_years: float = 3.0
    raw_description: str
    required_skills: list[str] = []
    preferred_skills: list[str] = []
    optional_certifications: list[str] = []

class JobUpdate(BaseModel):
    title: Optional[str] = None
    department: Optional[str] = None
    experience_level: Optional[str] = None
    min_experience_years: Optional[float] = None
    raw_description: Optional[str] = None
    required_skills: Optional[list[str]] = None
    preferred_skills: Optional[list[str]] = None
    optional_certifications: Optional[list[str]] = None

class JobResponse(BaseModel):
    id: str
    title: str
    department: str
    experience_level: str
    min_experience_years: float
    raw_description: str
    required_skills: list[str]
    preferred_skills: list[str]
    optional_certifications: list[str]
    inclusivity_score: float
    exclusionary_flags: list[dict[str, Any]]
    created_at: datetime.datetime
    updated_at: datetime.datetime

    model_config = ConfigDict(from_attributes=True)

# Match schemas
class MatchWeightConfig(BaseModel):
    weight_required_skills: float = Field(0.40, ge=0.0, le=1.0)
    weight_preferred_skills: float = Field(0.15, ge=0.0, le=1.0)
    weight_tfidf: float = Field(0.15, ge=0.0, le=1.0)
    weight_semantic: float = Field(0.20, ge=0.0, le=1.0)
    weight_experience: float = Field(0.10, ge=0.0, le=1.0)
    semantic_threshold: float = Field(0.68, ge=0.0, le=1.0)

class RequirementEvidence(BaseModel):
    requirement: str
    evidence_snippet: str
    technique: str # Direct Lexical, Semantic Similarity, Transferable Concept, Missing
    similarity_score: float
    confidence: str # High, Medium, Needs Review
    is_required: bool
    recruiter_confirmed: Optional[bool] = None

class MatchResponse(BaseModel):
    id: str
    candidate_id: str
    candidate_reference: str
    candidate_name: str
    job_id: str
    job_title: str
    overall_score: float
    alignment_category: str
    required_skill_score: float
    preferred_skill_score: float
    tfidf_score: float
    semantic_score: float
    experience_score: float
    matched_skills: list[str]
    missing_skills: list[str]
    transferable_skills: list[dict[str, Any]]
    tfidf_top_terms: list[dict[str, Any]]
    requirement_evidence: list[RequirementEvidence]
    reviewer_status: str
    reviewer_notes: str
    correction_reason: str
    reviewed_by: Optional[str]
    reviewed_at: Optional[datetime.datetime]
    created_at: datetime.datetime

    model_config = ConfigDict(from_attributes=True)

class ReviewUpdateRequest(BaseModel):
    reviewer_status: str # Pending, Reviewed, Needs Clarification
    reviewer_notes: Optional[str] = ""
    correction_reason: Optional[str] = ""
    reviewer_name: Optional[str] = "Recruiter Reviewer"
    requirement_confirmations: Optional[dict[str, bool]] = None

class AuditLogResponse(BaseModel):
    id: str
    action_type: str
    entity_type: str
    entity_id: str
    reviewer: str
    previous_state: Optional[dict[str, Any]]
    new_state: Optional[dict[str, Any]]
    reason: str
    timestamp: datetime.datetime

    model_config = ConfigDict(from_attributes=True)

class JobLinterResult(BaseModel):
    inclusivity_score: float
    flags: list[dict[str, Any]]
    summary: str

class ProxyVariableAnalysis(BaseModel):
    detected_proxies: list[dict[str, Any]]
    risk_level: str
    recommendation: str

class AttributeStrippingResult(BaseModel):
    original_score: float
    stripped_score: float
    delta: float
    score_is_invariant: bool
    stripped_attributes: list[str]
    explanation: str
