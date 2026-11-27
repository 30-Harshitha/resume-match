from typing import Dict, Any, List
from app.core.config import settings
from app.models.schemas import MatchWeightConfig
from app.nlp.tfidf_matcher import tfidf_matcher
from app.nlp.semantic_matcher import semantic_matcher

def calculate_skill_overlap(candidate_skills: List[str], target_skills: List[str]):
    """Calculates matched and missing skills with case-insensitive normalization."""
    if not target_skills:
        return 1.0, [], []

    cand_lower = {s.lower().strip() for s in candidate_skills}
    matched = []
    missing = []

    for req in target_skills:
        req_clean = req.lower().strip()
        # Direct check or substring match (e.g., 'docker' in 'docker containerization')
        found = any(c == req_clean or c in req_clean or req_clean in c for c in cand_lower)
        if found:
            matched.append(req)
        else:
            missing.append(req)

    coverage = len(matched) / len(target_skills)
    return round(coverage, 4), matched, missing

def calculate_experience_score(candidate_years: float | None, required_years: float | None) -> float:
    """Calculates experience alignment score without penalizing non-traditional entries harshly."""
    if not required_years or required_years <= 0:
        return 1.0
    if candidate_years is None:
        return 0.50 # Neutral midpoint when explicit years aren't parsed
    
    ratio = candidate_years / required_years
    return round(min(1.0, max(0.20, ratio)), 4)

def run_candidate_job_match(
    candidate_data: Dict[str, Any],
    job_data: Dict[str, Any],
    weights: MatchWeightConfig = None
) -> Dict[str, Any]:
    """
    Executes the modular 5-stage FairMatch AI matching pipeline:
    1. Required skill coverage
    2. Preferred skill coverage
    3. TF-IDF lexical similarity + top contributing terms
    4. Sentence Transformers semantic similarity + evidence snippets
    5. Experience alignment
    """
    if weights is None:
        weights = MatchWeightConfig()

    cand_skills = candidate_data.get("technical_skills", [])
    raw_text = candidate_data.get("raw_text", "")
    cand_exp = candidate_data.get("experience_years")

    req_skills = job_data.get("required_skills", [])
    pref_skills = job_data.get("preferred_skills", [])
    job_text = job_data.get("raw_description", "")
    min_exp = job_data.get("min_experience_years", 3.0)

    # 1. Required Skill Coverage
    req_cov, matched_req, missing_req = calculate_skill_overlap(cand_skills, req_skills)

    # 2. Preferred Skill Coverage
    pref_cov, matched_pref, missing_pref = calculate_skill_overlap(cand_skills, pref_skills)

    # 3. TF-IDF Lexical Match
    tfidf_sim, top_terms = tfidf_matcher.calculate_similarity(raw_text, job_text, top_n_terms=8)

    # 4. Semantic Similarity & Requirement Evidence
    all_target_requirements = req_skills + pref_skills
    if not all_target_requirements:
        all_target_requirements = [job_data.get("title", "Software Engineer")]

    sem_sim, evidence_items, transferable = semantic_matcher.match_requirements(
        resume_text=raw_text,
        requirements=all_target_requirements,
        candidate_skills=cand_skills,
        threshold=weights.semantic_threshold
    )

    # 5. Experience Alignment Score
    exp_score = calculate_experience_score(cand_exp, min_exp)

    # 6. Combined Transparent Weighted Score (0 - 100)
    composite_raw = (
        weights.weight_required_skills * req_cov +
        weights.weight_preferred_skills * pref_cov +
        weights.weight_tfidf * tfidf_sim +
        weights.weight_semantic * sem_sim +
        weights.weight_experience * exp_score
    )

    # Scale to percentage (0 - 100)
    overall_score = round(max(0.0, min(100.0, composite_raw * 100)), 1)

    # Neutral Alignment Categorization
    if overall_score >= 75.0:
        alignment_category = "Strong evidence of alignment"
    elif overall_score >= 50.0:
        alignment_category = "Partial evidence of alignment"
    else:
        alignment_category = "More information needed"

    all_matched = sorted(list(set(matched_req + matched_pref)))
    all_missing = sorted(list(set(missing_req + missing_pref)))

    return {
        "overall_score": overall_score,
        "alignment_category": alignment_category,
        "required_skill_score": round(req_cov * 100, 1),
        "preferred_skill_score": round(pref_cov * 100, 1),
        "tfidf_score": round(tfidf_sim * 100, 1),
        "semantic_score": round(sem_sim * 100, 1),
        "experience_score": round(exp_score * 100, 1),
        "matched_skills": all_matched,
        "missing_skills": all_missing,
        "transferable_skills": transferable,
        "tfidf_top_terms": top_terms,
        "requirement_evidence": evidence_items
    }
