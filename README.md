# FairMatch AI — Responsible Resume Screening & Job-Matching Engine

> **“Better matches. Fairer opportunities.”**

FairMatch AI is a modern, transparent, and responsible web application that bridges candidates and job descriptions using genuine Natural Language Processing:
- **Named Entity Recognition (NER)**: spaCy (`en_core_web_sm`) augmented with custom skill, education, certification, and experience PhraseMatchers.
- **TF-IDF & Cosine Similarity**: scikit-learn unigram/bigram vectorizer extracting exact lexical overlap and top contributing terms.
- **Sentence Transformer Semantic Embeddings**: `all-MiniLM-L6-v2` 384-dimensional dense vectors identifying conceptual matches and transferable engineering skills.
- **Explainable AI (XAI)**: Requirement-by-requirement evidence snippets proving why a match occurred.
- **Bias Auditing & Responsible AI Center**: Real-time job description exclusionary language linter, proxy variable detector, and attribute stripping invariance simulations.
- **Human-in-the-Loop Review**: Decisions belong strictly to authorized human recruiters; automated candidate rejections are prohibited.

---

## Architecture Overview

```
FairMatch AI Architecture
├── Frontend (React 18 + Vite + TypeScript + Tailwind CSS + Lucide Icons + Recharts)
│   ├── Landing Page (Visual 5-stage pipeline, features, ethical pledge)
│   ├── Recruiter Dashboard (KPIs, match curve, review breakdown, live audit stream)
│   ├── Resume Manager (Upload PDF/DOCX/TXT, paste text, entity highlighter, inline editor)
│   ├── Job Manager (CRUD roles, required vs preferred skills, inclusive wording linter)
│   ├── Matching Engine (Transparent scoring sliders, side-by-side candidate comparison)
│   ├── Explainable AI Panel ("Why this match?" requirement evidence snippets)
│   ├── Bias & Fairness Center (Feature audit, proxy scanner, attribute stripping test)
│   ├── Human Review & Audit Trail (Recruiter notes, status overrides, sanitized export)
│   └── Methodology Guide (Mathematical formulation, failure modes, privacy policy)
│
└── Backend (FastAPI + SQLAlchemy + SQLite / PostgreSQL)
    ├── /api/resumes (Multi-format parser, NER extraction, entity editing, deletion)
    ├── /api/jobs (Job requirements management, real-time wording linter)
    ├── /api/matching (5-stage weighted match engine, explainability breakdown, comparison)
    ├── /api/fairness (Exclusionary phrases linter, proxy detection, attribute stripping)
    ├── /api/review (Recruiter status updates, override justification, audit trail)
    ├── /api/audit (Chronological immutable audit log retrieval)
    └── /api/demo (Synthetic benchmark generator, auto-seeding, sample file downloads)
```

---

## 5-Stage Transparent NLP Matching Formula

FairMatch AI rejects uninterpretable black-box algorithms. Every score is computed via a transparent, configurable linear formula:

$$\text{Score} = \left[ w_{\text{req}} C_{\text{req}} + w_{\text{pref}} C_{\text{pref}} + w_{\text{tfidf}} S_{\text{tfidf}} + w_{\text{sem}} S_{\text{sem}} + w_{\text{exp}} S_{\text{exp}} \right] \times 100$$

| Component | Default Weight | Description |
|---|---|---|
| **Required Skills ($C_{\text{req}}$)** | 40% | Exact match percentage across mandatory requirements |
| **Preferred Skills ($C_{\text{pref}}$)** | 15% | Match percentage across nice-to-have qualifications |
| **Semantic Similarity ($S_{\text{sem}}$)** | 20% | Sentence Transformer cosine similarity for transferable concepts |
| **TF-IDF Lexical ($S_{\text{tfidf}}$)** | 15% | Term Frequency-Inverse Document Frequency lexical overlap |
| **Experience ($S_{\text{exp}}$)** | 10% | Verified years of experience relative to target criteria |
| **Protected Demographics** | **0% (Excluded)** | Strictly omitted from all scoring factors |

### Neutral Alignment Categorization
- **Strong evidence of alignment** ($\ge 75\%$): Robust textual evidence across requirements.
- **Partial evidence of alignment** ($50\% - 74\%$): Partial overlap or transferable concepts; recruiter clarification recommended.
- **More information needed** ($< 50\%$): Key requirements unverified in submitted document.

---

## Quickstart & Local Installation

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Setup Backend
```bash
cd backend
python -m pip install -r requirements.txt
python -m spacy download en_core_web_sm
```

### 2. Run Backend Server
```bash
# In backend directory (or double-click start_backend.bat)
set PYTHONPATH=%CD%
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
API Documentation will be live at: `http://127.0.0.1:8000/docs`

### 3. Setup & Run Frontend
```bash
cd frontend
npm.cmd install
npm.cmd run dev
```
Frontend Web Application will be live at: `http://localhost:5173`

---

## Automated Tests

Run the complete backend test suite:
```bash
set PYTHONPATH=%CD%\backend
python -m pytest backend/tests -v
```
Or double-click `run_tests.bat`.

The test suite covers:
- `test_parser.py`: Multi-format text extraction (PDF, DOCX, TXT) and corruption handling.
- `test_ner.py`: spaCy NER entity detection, certifications, degrees, and experience spans.
- `test_matching.py`: TF-IDF cosine calculations, Sentence Transformers embeddings, and combined formula.
- `test_bias.py`: Inclusionary wording linter, proxy variable analysis, and attribute stripping score invariance.
- `test_api.py`: FastAPI endpoints, demo seeding, and audit trail retrieval.

---

## Synthetic Benchmark Dataset

The system includes 5 realistic synthetic resumes and 3 synthetic job descriptions:
1. **CAND-801 (Alex Morgan)**: Senior Python Full-Stack & Cloud Engineer (FastAPI, React, AWS, Docker).
2. **CAND-802 (Jordan Taylor)**: Distributed Systems Backend Developer (Go, Kubernetes, Microservices, REST APIs). Showcases semantic matching exceeding TF-IDF.
3. **CAND-803 (Priya Sharma)**: ML & NLP Applications Developer (PyTorch, Hugging Face, Scikit-learn, SQL).
4. **CAND-804 (Marcus Chen)**: Bootcamp & Self-Taught Full-Stack Developer (TypeScript, React, Node.js). Showcases non-traditional educational pathway handling.
5. **CAND-805 (Elena Rostova)**: Cloud Infrastructure & DevOps Specialist (Terraform, Kubernetes, Linux, Prometheus).

Synthetic sample files (`.pdf`, `.docx`, `.txt`) are automatically generated in `backend/data/sample_resumes/` and can be downloaded directly from the UI to test live document uploads.

---

## Responsible AI Guarantees

1. **AI Assists; Humans Decide**: AI provides evidence-backed decision support. Consequential hiring choices belong solely to human reviewers.
2. **Missing Keywords $\ne$ Inability**: Omission of a term is never treated as proof of incompetence.
3. **Zero Demographic Inference**: We strictly forbid inferring race, gender, age, religion, or caste from photos or text.
4. **Candidate Right to Rectification & Erasure**: Users can edit extracted entities or delete documents completely at any time.
5. **Auditable Decision Trail**: All reviewer notes, status changes, and weight adjustments are recorded in an immutable audit log.
