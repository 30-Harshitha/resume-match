from app.nlp.bias_auditor import bias_auditor
from app.nlp.matching_engine import run_candidate_job_match

def test_job_linter_detects_exclusionary_terms():
    biased_jd = """
    We need a rockstar 10x developer and ninja coder who graduated from an Ivy League university.
    Must be a young and energetic team player with unlimited overtime availability.
    """
    res = bias_auditor.lint_job_description(biased_jd)
    assert res["inclusivity_score"] < 70.0
    assert len(res["flags"]) >= 3
    categories = [f["category"] for f in res["flags"]]
    assert any("Hyper-competitive" in c for c in categories)
    assert any("Age Proxy" in c for c in categories)
    assert any("Socioeconomic" in c for c in categories)

def test_proxy_variable_detection():
    resume_text = "Graduated class of 2012. Living in 94105. Coding bootcamp graduate."
    entities = {"education": [{"degree": "Coding Bootcamp"}]}
    res = bias_auditor.inspect_proxy_risks(resume_text, entities)
    assert len(res["detected_proxies"]) >= 2

def test_attribute_stripping_score_invariance():
    cand = {
        "candidate_name": "Jane Doe",
        "raw_text": "Jane Doe, email: jane.doe@example.com, phone: 555-123-4567. Python and FastAPI developer with 5 years experience.",
        "technical_skills": ["python", "fastapi"],
        "experience_years": 5.0
    }
    job = {
        "title": "Python Developer",
        "raw_description": "Python FastAPI developer needed.",
        "required_skills": ["python", "fastapi"],
        "preferred_skills": [],
        "min_experience_years": 3.0
    }
    res = bias_auditor.simulate_attribute_stripping(cand, job, run_candidate_job_match)
    assert res["score_is_invariant"] is True
    assert res["delta"] <= 3.0
