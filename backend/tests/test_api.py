import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.database import engine, Base

@pytest.fixture(scope="module", autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    yield

def test_health_check():
    with TestClient(app) as client:
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"

def test_seed_and_list_jobs():
    with TestClient(app) as client:
        seed_res = client.post("/api/demo/reset-seed")
        assert seed_res.status_code == 200
        
        jobs_res = client.get("/api/jobs")
        assert jobs_res.status_code == 200
        jobs = jobs_res.json()
        assert len(jobs) >= 3

def test_list_resumes():
    with TestClient(app) as client:
        res = client.get("/api/resumes")
        assert res.status_code == 200
        cands = res.json()
        assert len(cands) >= 5
        assert "reference_id" in cands[0]
        assert "extracted_entities" in cands[0]

def test_fairness_overview():
    with TestClient(app) as client:
        res = client.get("/api/fairness/overview")
        assert res.status_code == 200
        data = res.json()
        assert "average_job_inclusivity_score" in data
        assert "feature_contributions" in data
