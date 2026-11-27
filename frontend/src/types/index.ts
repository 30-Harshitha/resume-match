export interface ExtractedEntities {
  technical_skills: string[];
  programming_languages: string[];
  frameworks: string[];
  tools_and_platforms: string[];
  certifications: string[];
  education: Array<{
    degree: string;
    confidence: string;
    status: string;
  }>;
  job_titles: string[];
  experience_years: number | null;
  experience_snippets?: string[];
  entity_spans?: Array<{
    start: number;
    end: number;
    text: string;
    label: string;
  }>;
  uncertain_fields?: string[];
  extraction_confidence?: number;
}

export interface Candidate {
  id: string;
  reference_id: string;
  candidate_name: string;
  email?: string;
  filename: string;
  file_type: string;
  raw_text: string;
  normalized_text: string;
  extracted_entities: ExtractedEntities;
  uncertain_fields: string[];
  extraction_confidence: number;
  is_synthetic: boolean;
  created_at: string;
  updated_at: string;
}

export interface ExclusionaryFlag {
  matched_phrases: string[];
  category: string;
  severity: 'High' | 'Medium' | 'Low';
  explanation: string;
  suggestion: string;
}

export interface Job {
  id: string;
  title: string;
  department: string;
  experience_level: string;
  min_experience_years: number;
  raw_description: string;
  required_skills: string[];
  preferred_skills: string[];
  optional_certifications: string[];
  inclusivity_score: number;
  exclusionary_flags: ExclusionaryFlag[];
  created_at: string;
  updated_at: string;
}

export interface RequirementEvidence {
  requirement: string;
  evidence_snippet: string;
  technique: 'Direct Lexical' | 'Semantic Similarity' | 'Transferable Concept' | 'Missing';
  similarity_score: number;
  confidence: 'High' | 'Medium' | 'Needs Review';
  is_required: boolean;
  recruiter_confirmed: boolean | null;
}

export interface MatchRecord {
  id: string;
  candidate_id: string;
  candidate_reference: string;
  candidate_name: string;
  job_id: string;
  job_title: string;
  overall_score: number;
  alignment_category: 'Strong evidence of alignment' | 'Partial evidence of alignment' | 'More information needed';
  required_skill_score: number;
  preferred_skill_score: number;
  tfidf_score: number;
  semantic_score: number;
  experience_score: number;
  matched_skills: string[];
  missing_skills: string[];
  transferable_skills: Array<{
    candidate_skill: string;
    job_requirement: string;
    relationship: string;
  }>;
  tfidf_top_terms: Array<{
    term: string;
    contribution: number;
    resume_tfidf: number;
    job_tfidf: number;
  }>;
  requirement_evidence: RequirementEvidence[];
  reviewer_status: 'Pending' | 'Reviewed' | 'Needs Clarification';
  reviewer_notes: string;
  correction_reason: string;
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  action_type: string;
  entity_type: string;
  entity_id: string;
  reviewer: string;
  previous_state?: any;
  new_state?: any;
  reason: string;
  timestamp: string;
}

export interface FairnessOverview {
  total_jobs_audited: number;
  average_job_inclusivity_score: number;
  human_review_required_items: number;
  human_reviewed_items: number;
  candidates_with_uncertain_fields: number;
  feature_contributions: Array<{
    feature: string;
    weight: string;
    status: string;
  }>;
  demographic_fairness_status: string;
  responsible_ai_commitments: string[];
}

export interface JobLinterResult {
  inclusivity_score: number;
  flags: ExclusionaryFlag[];
  summary: string;
}

export interface ProxyVariableAnalysis {
  detected_proxies: Array<{
    field: string;
    detected_values: string[];
    proxy_risk: string;
    impact: string;
    action: string;
  }>;
  risk_level: 'High' | 'Medium' | 'Low';
  recommendation: string;
}

export interface AttributeStrippingResult {
  original_score: number;
  stripped_score: number;
  delta: number;
  score_is_invariant: boolean;
  stripped_attributes: string[];
  explanation: string;
}
