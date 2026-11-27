import os
from pathlib import Path
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = BASE_DIR / "data"
UPLOAD_DIR = DATA_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

class Settings(BaseModel):
    PROJECT_NAME: str = "FairMatch AI"
    TAGLINE: str = "Better matches. Fairer opportunities."
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR / 'fairmatch.db'}")
    
    # File handling
    MAX_UPLOAD_SIZE_MB: int = 5
    ALLOWED_EXTENSIONS: list[str] = [".pdf", ".docx", ".txt"]
    UPLOAD_PATH: Path = UPLOAD_DIR
    
    # NLP Models
    SPACY_MODEL: str = "en_core_web_sm"
    SENTENCE_TRANSFORMER_MODEL: str = "all-MiniLM-L6-v2"
    SEMANTIC_SIMILARITY_THRESHOLD: float = 0.68
    
    # Default matching formula weights (must sum to 1.0)
    WEIGHT_REQUIRED_SKILLS: float = 0.40
    WEIGHT_PREFERRED_SKILLS: float = 0.15
    WEIGHT_TFIDF: float = 0.15
    WEIGHT_SEMANTIC: float = 0.20
    WEIGHT_EXPERIENCE: float = 0.10
    
    # CORS
    BACKEND_CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "*"
    ]

settings = Settings()
