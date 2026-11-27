from app.nlp.tfidf_matcher import tfidf_matcher
from app.nlp.semantic_matcher import semantic_matcher
from app.nlp.matching_engine import run_candidate_job_match, calculate_skill_overlap

def test_tfidf_matcher_overlap():
    resume = "Built high-throughput backend APIs using FastAPI and Python with PostgreSQL."
    job = "We need a Senior Python Engineer experienced in FastAPI, REST APIs, and PostgreSQL."
    sim, top_terms = tfidf_matcher.calculate_similarity(resume, job)
    assert sim > 0.10
    assert len(top_terms) > 0
    term_names = [t["term"] for t in top_terms]
    assert any("fastapi" in t or "python" in t or "postgresql" in t for t in term_names)

def test_semantic_transferable_match():
    resume = "Developed asynchronous microservices and exposed HTTP web endpoints for high-throughput client apps."
    requirements = ["REST API development"]
    sim, evidence, transferable = semantic_matcher.match_requirements(
        resume_text=resume,
        requirements=requirements,
        candidate_skills=["python", "flask"],
        threshold=0.65
    )
    assert len(evidence) == 1
    assert evidence[0]["similarity_score"] > 0.25

def test_run_candidate_job_match_formula():
    cand = {
        "candidate_name": "Test Candidate",
        "raw_text": "Experienced Python and FastAPI backend engineer with Docker and PostgreSQL.",
        "technical_skills": ["python", "fastapi", "docker", "postgresql"],
        "experience_years": 4.0
    }
    job = {
        "title": "Python Developer",
        "raw_description": "Looking for Python, FastAPI, Docker, and PostgreSQL developer with 3+ years experience.",
        "required_skills": ["python", "fastapi"],
        "preferred_skills": ["docker", "postgresql"],
        "min_experience_years": 3.0
    }
    match_res = run_candidate_job_match(cand, job)
    assert match_res["overall_score"] >= 75.0
    assert match_res["alignment_category"] == "Strong evidence of alignment"
    assert "python" in match_res["matched_skills"]
    assert "fastapi" in match_res["matched_skills"]
