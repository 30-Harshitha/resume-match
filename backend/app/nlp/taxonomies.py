"""Taxonomies and dictionaries for FairMatch AI NLP matching and bias auditing."""

PROGRAMMING_LANGUAGES = [
    "python", "javascript", "typescript", "go", "golang", "rust", "java", "c++", "c#",
    "c", "ruby", "php", "swift", "kotlin", "scala", "r", "julia", "sql", "bash", "shell",
    "html", "css", "dart", "elixir", "haskell", "perl"
]

FRAMEWORKS = [
    "fastapi", "flask", "django", "express", "express.js", "react", "react.js", "next.js",
    "vue", "vue.js", "angular", "svelte", "spring", "spring boot", "nestjs", "asp.net",
    "ruby on rails", "pytorch", "tensorflow", "keras", "scikit-learn", "sklearn", "pandas",
    "numpy", "huggingface", "transformers", "spacy", "nltk", "langchain", "tailwind",
    "bootstrap", "graphql", "grpc", "redux", "node.js", "nodejs"
]

TOOLS_AND_PLATFORMS = [
    "docker", "kubernetes", "k8s", "aws", "amazon web services", "azure", "gcp",
    "google cloud platform", "terraform", "ansible", "git", "github", "gitlab", "ci/cd",
    "github actions", "jenkins", "circleci", "prometheus", "grafana", "datadog", "elk",
    "elasticsearch", "kafka", "rabbitmq", "redis", "postgresql", "postgres", "mongodb",
    "mysql", "sqlite", "dynamodb", "linux", "unix", "nginx", "apache", "rest api", "rest apis",
    "microservices", "serverless", "lambda", "helm", "argo cd"
]

CERTIFICATIONS = [
    "aws certified solutions architect", "aws certified developer", "aws certified sysops",
    "certified kubernetes administrator", "cka", "certified kubernetes application developer", "ckad",
    "hashicorp certified terraform associate", "gcp professional cloud architect",
    "azure solutions architect expert", "cissp", "pmp", "comptia security+", "scrum master",
    "ceh", "cisa", "aws certified machine learning"
]

EDUCATION_DEGREES = [
    "bachelor of science", "b.s.", "bs", "bachelor of engineering", "b.e.", "be",
    "bachelor of technology", "b.tech", "btech", "bachelor of arts", "b.a.", "ba",
    "master of science", "m.s.", "ms", "master of technology", "m.tech", "master of business administration", "mba",
    "ph.d.", "phd", "doctorate", "associate degree", "coding bootcamp", "bootcamp graduate", "self-taught"
]

JOB_TITLES = [
    "full stack engineer", "full stack developer", "full-stack engineer", "backend engineer",
    "backend developer", "frontend engineer", "frontend developer", "software engineer",
    "senior software engineer", "lead engineer", "staff engineer", "devops engineer",
    "cloud engineer", "site reliability engineer", "sre", "machine learning engineer",
    "ml engineer", "data engineer", "data scientist", "solutions architect", "system administrator"
]

# Transferable skill concepts mapping
TRANSFERABLE_CONCEPTS = {
    "flask": ["fastapi", "rest apis", "python backend", "microservices"],
    "fastapi": ["flask", "rest apis", "python backend", "asyncio"],
    "django": ["python backend", "orm", "mvc", "rest apis"],
    "express": ["node.js backend", "rest apis", "javascript backend"],
    "node.js": ["express", "javascript backend", "server-side javascript"],
    "react": ["frontend development", "ui engineering", "component architecture"],
    "docker": ["containerization", "containers", "reproducible environments", "devops"],
    "kubernetes": ["container orchestration", "cloud infrastructure", "microservices scaling"],
    "aws": ["cloud infrastructure", "cloud computing", "distributed systems"],
    "gcp": ["cloud infrastructure", "cloud computing", "distributed systems"],
    "azure": ["cloud infrastructure", "cloud computing", "distributed systems"],
    "postgresql": ["relational databases", "sql", "data persistence", "acid compliance"],
    "mongodb": ["nosql", "document database", "data persistence"],
    "pytorch": ["deep learning", "neural networks", "machine learning", "nlp"],
    "tensorflow": ["deep learning", "neural networks", "machine learning"],
    "terraform": ["infrastructure as code", "iac", "cloud automation"],
    "ci/cd": ["continuous integration", "automated testing", "release automation"]
}

# Exclusionary or biased wording audit dictionary for Job Descriptions
EXCLUSIONARY_TERMS = [
    {
        "pattern": r"\b(ninja|rockstar|guru|wizard|jedi)\b",
        "category": "Hyper-competitive / Exclusionary Tone",
        "severity": "Medium",
        "explanation": "Culture-jargon that discourages qualified, collaborative candidates and disproportionately deters underrepresented groups.",
        "suggestion": "Replace with specific technical capabilities, e.g., 'Experienced Engineer' or 'Proficient Developer'."
    },
    {
        "pattern": r"\b(young\s+(?:and\s+)?(?:energetic|dynamic)|recent\s+grad(?:uate)?s?\s+only|under\s+\d{2})\b",
        "category": "Age Proxy / Exclusionary Criteria",
        "severity": "High",
        "explanation": "Direct or indirect proxy for age discrimination. Competence is not defined by chronological age.",
        "suggestion": "Focus on role requirements: 'Collaborative team member', 'Strong analytical skills', or 'Growth-oriented mindset'."
    },
    {
        "pattern": r"\b(native\s+english\s+speaker|mother\s+tongue)\b",
        "category": "National Origin Proxy",
        "severity": "High",
        "explanation": "May unlawfully exclude fluent non-native English speakers who have excellent professional language proficiency.",
        "suggestion": "Replace with 'Strong professional verbal and written English communication skills'."
    },
    {
        "pattern": r"\b(pedigree|top[- ]tier\s+university|ivy\s+league|premier\s+institution)\b",
        "category": "Socioeconomic Bias Proxy",
        "severity": "High",
        "explanation": "Institutional prestige is a known proxy for socioeconomic status rather than job competence or verified skills.",
        "suggestion": "Evaluate demonstrated skills, technical portfolio, or relevant project experience directly."
    },
    {
        "pattern": r"\b(killer|crush\s+it|aggressive|ruthless|dominate|badass)\b",
        "category": "Masculine-Coded / Hostile Tone",
        "severity": "Medium",
        "explanation": "Aggressive, combative phrasing that creates perceived hostile workplace culture and lowers application diversity.",
        "suggestion": "Use collaborative phrasing: 'Goal-driven', 'Results-oriented', or 'Impact-focused'."
    },
    {
        "pattern": r"\b(work\s+around\s+the\s+clock|24/7\s+availability|no\s+excuses|unlimited\s+overtime)\b",
        "category": "Caregiver / Disability Barrier",
        "severity": "High",
        "explanation": "Disproportionately excludes working parents, caregivers, and individuals with disabilities without justifiable business necessity.",
        "suggestion": "Specify realistic core working hours and clear on-call rotation schedules."
    }
]

# Sensitive proxy variables to audit in resumes
PROXY_VARIABLES = [
    {
        "field": "graduation_year",
        "proxy_for": "Age",
        "risk_description": "Can inadvertently reveal candidate age and trigger unconscious age bias in preliminary screening.",
        "mitigation": "Mask graduation years during initial skill evaluation."
    },
    {
        "field": "university_prestige",
        "proxy_for": "Socioeconomic Background",
        "risk_description": "High correlation with generational wealth and demographic privilege rather than software engineering capability.",
        "mitigation": "Evaluate validated skill evidence and projects rather than alma mater ranking."
    },
    {
        "field": "physical_address_zip",
        "proxy_for": "Race / Socioeconomic Area",
        "risk_description": "Postal codes are historically correlated with residential demographic segregation.",
        "mitigation": "Redact specific street addresses and postal codes; only assess general work authorization and location eligibility."
    },
    {
        "field": "name_and_pronouns",
        "proxy_for": "Gender / Ethnicity",
        "risk_description": "Studies show names trigger unconscious racial and gender bias during manual resume perusal.",
        "mitigation": "Support anonymized recruiter review with candidate reference IDs (e.g. CAND-801)."
    }
]
