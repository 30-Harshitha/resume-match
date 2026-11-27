from app.nlp.ner_extractor import ner_pipeline

def test_extract_technical_skills():
    resume_text = """
    Software Engineer with 5+ years of experience.
    Proficient in Python, FastAPI, Docker, and PostgreSQL.
    Architected microservices deployed on AWS and Kubernetes.
    """
    res = ner_pipeline.extract(resume_text)
    skills = res["technical_skills"]
    assert "python" in skills
    assert "fastapi" in skills
    assert "docker" in skills
    assert "kubernetes" in skills
    assert res["experience_years"] is not None
    assert res["experience_years"] >= 5.0

def test_extract_education_and_certifications():
    text = """
    Education:
    Bachelor of Science in Computer Science
    
    Certifications:
    AWS Certified Solutions Architect
    Certified Kubernetes Administrator (CKA)
    """
    res = ner_pipeline.extract(text)
    assert len(res["education"]) > 0
    assert any("bachelor" in e["degree"].lower() for e in res["education"])
    assert len(res["certifications"]) > 0

def test_uncertain_fields_flagged():
    # Minimal text lacking education or certifications
    text = "Full-stack developer with React and Node.js skills."
    res = ner_pipeline.extract(text)
    assert len(res["uncertain_fields"]) > 0
    assert any("education" in u.lower() for u in res["uncertain_fields"])
