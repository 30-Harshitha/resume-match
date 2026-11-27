from pathlib import Path
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
import docx

CANDIDATES_DATA = [
    {
        "reference_id": "CAND-801",
        "candidate_name": "Alex Morgan (Synthetic)",
        "email": "alex.morgan.demo@fairmatch.synthetic",
        "filename": "Alex_Morgan_Resume.pdf",
        "file_type": "pdf",
        "text": """ALEX MORGAN (SYNTHETIC PROFILE)
Email: alex.morgan.demo@fairmatch.synthetic | Location: Remote / San Francisco, CA

PROFESSIONAL SUMMARY
Senior Full-Stack and Cloud Engineer with 6+ years of experience architecting resilient web platforms and RESTful microservices. Specialized in Python, FastAPI, React, and AWS cloud deployments. Strong advocate for clean architecture, automated testing, and inclusive engineering teams.

TECHNICAL SKILLS
• Programming Languages: Python, JavaScript, TypeScript, SQL, Bash
• Frameworks: FastAPI, React, Flask, Django, Tailwind, Node.js
• Tools & Platforms: Docker, Kubernetes, AWS, PostgreSQL, Redis, Git, Linux, CI/CD, GitHub Actions
• Architecture: REST APIs, Microservices, Event-Driven Architecture

PROFESSIONAL EXPERIENCE
Senior Software Engineer | CloudScale Systems (2021 - Present)
• Designed and developed high-throughput backend services using FastAPI and Python, handling 15M daily requests with sub-50ms latency.
• Built responsive, accessible frontends using React, TypeScript, and modern component libraries.
• Implemented continuous integration and deployment pipelines using Docker, GitHub Actions, and AWS ECS.
• Managed data persistence layers using PostgreSQL with optimized indexing and Redis for caching.

Full-Stack Developer | InnovateTech Labs (2018 - 2021)
• Built REST APIs and full-stack features using Python, Flask, and React.
• Migrated legacy monolithic services into containerized microservices using Docker and Kubernetes.
• Mentored junior engineers and conducted peer code reviews with a focus on maintainability.

EDUCATION & CERTIFICATIONS
• Bachelor of Science in Computer Science | State University (Graduated 2018)
• AWS Certified Solutions Architect - Associate
"""
    },
    {
        "reference_id": "CAND-802",
        "candidate_name": "Jordan Taylor (Synthetic)",
        "email": "jordan.taylor.demo@fairmatch.synthetic",
        "filename": "Jordan_Taylor_Resume.docx",
        "file_type": "docx",
        "text": """JORDAN TAYLOR (SYNTHETIC PROFILE)
Email: jordan.taylor.demo@fairmatch.synthetic | Location: Remote / Chicago, IL

PROFESSIONAL SUMMARY
Distributed Systems and Backend Engineer with 5 years of experience building scalable backend microservices, robust HTTP endpoints, and container orchestration workflows. Deep expertise in Go, Kubernetes, Linux, and gRPC.

TECHNICAL SKILLS
• Programming Languages: Go, Golang, Python, SQL, Shell, C++
• Frameworks: Express, Flask, gRPC, Gin
• Tools & Platforms: Kubernetes, Docker, Linux, Kafka, RabbitMQ, PostgreSQL, Prometheus, Grafana, Git, CI/CD
• Systems: Distributed Systems, Container Orchestration, HTTP Endpoints, REST APIs

PROFESSIONAL EXPERIENCE
Backend Systems Engineer | Nexus Distributed Networks (2021 - Present)
• Built high-performance backend microservices using Go and exposed resilient HTTP endpoints and REST APIs.
• Engineered automated deployment manifests for container orchestration across multiple Kubernetes clusters.
• Integrated distributed streaming pipelines with Kafka and PostgreSQL persistence layers.
• Monitored system reliability with Prometheus and Grafana alerting.

Software Engineer | Apex Systems (2019 - 2021)
• Developed server-side applications using Go and Python for high-concurrency data processing.
• Created Dockerized environments for reproducible development and automated testing.

EDUCATION & CERTIFICATIONS
• Bachelor of Science in Software Engineering | Technical Institute (2019)
• Certified Kubernetes Administrator (CKA)
"""
    },
    {
        "reference_id": "CAND-803",
        "candidate_name": "Priya Sharma (Synthetic)",
        "email": "priya.sharma.demo@fairmatch.synthetic",
        "filename": "Priya_Sharma_Resume.txt",
        "file_type": "txt",
        "text": """PRIYA SHARMA (SYNTHETIC PROFILE)
Email: priya.sharma.demo@fairmatch.synthetic | Location: Remote / Seattle, WA

PROFESSIONAL SUMMARY
Machine Learning and NLP Applications Developer with 4 years of experience delivering production machine learning systems, transformer pipelines, and intelligent API endpoints. Strong background in Python, PyTorch, Hugging Face, and Scikit-learn.

TECHNICAL SKILLS
• Programming Languages: Python, SQL, R, Bash
• Machine Learning & NLP: PyTorch, Hugging Face, Transformers, Scikit-learn, spaCy, NLTK, Pandas, NumPy
• Web & Deployment: FastAPI, Docker, Flask, REST APIs, Git, Linux, AWS

PROFESSIONAL EXPERIENCE
Machine Learning Engineer | SemanticAI Labs (2022 - Present)
• Trained, evaluated, and deployed BERT and RoBERTa transformer models for entity recognition and semantic search.
• Wrapped deep learning inference pipelines into lightweight FastAPI REST services with Docker containerization.
• Built automated data preprocessing workflows using Pandas and Scikit-learn for high-cardinality datasets.
• Implemented model bias audits and calibration metrics to prevent demographic disparities in search outputs.

Data Science Associate | DataCore Analytics (2020 - 2022)
• Developed predictive classification models and natural language extractors using Python and PyTorch.
• Collaborated with backend engineers to integrate model endpoints into customer-facing applications.

EDUCATION & CERTIFICATIONS
• Master of Science in Data Science | Pacific University (2020)
• AWS Certified Machine Learning - Specialty
"""
    },
    {
        "reference_id": "CAND-804",
        "candidate_name": "Marcus Chen (Synthetic)",
        "email": "marcus.chen.demo@fairmatch.synthetic",
        "filename": "Marcus_Chen_Resume.pdf",
        "file_type": "pdf",
        "text": """MARCUS CHEN (SYNTHETIC PROFILE)
Email: marcus.chen.demo@fairmatch.synthetic | Location: Remote / Austin, TX

PROFESSIONAL SUMMARY
Enthusiastic and pragmatic Full-Stack Developer with 2.5 years of experience delivering modern web applications. Non-traditional software background via coding bootcamp and active open-source contribution. Proven track record in TypeScript, React, Node.js, and MongoDB.

TECHNICAL SKILLS
• Languages: TypeScript, JavaScript, HTML, CSS, SQL, Python
• Frameworks: React, Next.js, Express, Node.js, Tailwind, Redux
• Databases & Tools: MongoDB, PostgreSQL, Git, Docker, REST APIs, Postman

PROFESSIONAL EXPERIENCE
Full-Stack Web Developer | AgileLaunch Software (2023 - Present)
• Built responsive, accessible user interfaces using React, Next.js, and Tailwind CSS.
• Developed RESTful backend services using Express and Node.js with secure JWT authentication.
• Architected MongoDB schemas and integrated PostgreSQL for relational customer billing workflows.

Junior Web Developer | CreativeStack Agency (2022 - 2023)
• Developed dynamic frontend components and integrated third-party REST APIs.
• Wrote unit and integration tests ensuring 85%+ test coverage.

EDUCATION & QUALIFICATIONS
• Full-Stack Software Engineering Intensive | Coding Bootcamp Graduate (2022)
• Self-taught programming portfolio with 20+ open source repositories
• Certifications: Not specified
"""
    },
    {
        "reference_id": "CAND-805",
        "candidate_name": "Elena Rostova (Synthetic)",
        "email": "elena.rostova.demo@fairmatch.synthetic",
        "filename": "Elena_Rostova_Resume.docx",
        "file_type": "docx",
        "text": """ELENA ROSTOVA (SYNTHETIC PROFILE)
Email: elena.rostova.demo@fairmatch.synthetic | Location: Remote / New York, NY

PROFESSIONAL SUMMARY
Senior Cloud & DevOps Infrastructure Engineer with 7 years of experience managing enterprise multi-cloud environments, Infrastructure as Code, and CI/CD pipelines. Expert in Terraform, Kubernetes, Linux, and AWS.

TECHNICAL SKILLS
• Cloud & Infra: AWS, GCP, Terraform, Kubernetes, Docker, Linux, Ansible, Helm
• Observability & CI/CD: Prometheus, Grafana, Datadog, GitHub Actions, Jenkins, CI/CD
• Scripting: Python, Bash, Shell, SQL

PROFESSIONAL EXPERIENCE
Senior Infrastructure Engineer | Enterprise CloudOps (2020 - Present)
• Architected and provisioned multi-region AWS cloud infrastructure using Terraform Infrastructure as Code.
• Managed production Kubernetes clusters running 200+ containerized microservices with Helm.
• Configured end-to-end observability stacks using Prometheus and Grafana dashboards for proactive incident resolution.
• Created automated CI/CD release pipelines with GitHub Actions and Docker.

DevOps Systems Administrator | Global FinTech Services (2017 - 2020)
• Automated server provisioning across 500+ Linux instances using Ansible and Bash.
• Managed database backups, network security groups, and cloud compliance auditing.

EDUCATION & CERTIFICATIONS
• Bachelor of Engineering in Information Technology | City University (2017)
• HashiCorp Certified Terraform Associate
• Certified Kubernetes Administrator (CKA)
"""
    }
]

JOBS_DATA = [
    {
        "id": "job_fullstack",
        "title": "Senior Python Full-Stack Engineer",
        "department": "Core Product Engineering",
        "experience_level": "Senior",
        "min_experience_years": 4.0,
        "required_skills": ["python", "fastapi", "react", "postgresql", "rest apis"],
        "preferred_skills": ["docker", "aws", "redis", "typescript"],
        "optional_certifications": ["AWS Certified Solutions Architect"],
        "raw_description": """Senior Python Full-Stack Engineer

About the Role:
We are seeking a collaborative Senior Python Full-Stack Engineer to lead the design and implementation of our next-generation web application. You will build high-throughput backend APIs and intuitive, accessible user interfaces.

Key Responsibilities:
• Build resilient, modular backend services in Python using modern frameworks like FastAPI.
• Develop responsive, accessible web frontends using React and modern CSS.
• Design and optimize relational schemas in PostgreSQL and integrate Redis caching.
• Expose clean REST APIs following OpenAPI standards.
• Collaborate with cross-functional teams in an inclusive, respectful engineering culture.

Required Qualifications:
• 4+ years of professional software engineering experience.
• Strong hands-on proficiency in Python and FastAPI.
• Solid frontend development experience with React.
• Demonstrated experience with PostgreSQL and relational data design.
• Practical background designing and consuming REST APIs.

Preferred Qualifications:
• Experience with Docker and containerized deployment workflows.
• Familiarity with AWS cloud environments.
• Experience with TypeScript and Redis."""
    },
    {
        "id": "job_devops",
        "title": "Cloud Infrastructure & DevOps Specialist",
        "department": "Platform & Reliability",
        "experience_level": "Senior",
        "min_experience_years": 5.0,
        "required_skills": ["kubernetes", "aws", "terraform", "ci/cd", "linux"],
        "preferred_skills": ["prometheus", "grafana", "docker", "python"],
        "optional_certifications": ["Certified Kubernetes Administrator", "HashiCorp Certified Terraform Associate"],
        "raw_description": """Cloud Infrastructure & DevOps Specialist

About the Role:
We are looking for an experienced Cloud Infrastructure and DevOps Specialist to maintain and scale our multi-region cloud infrastructure. You will champion Infrastructure as Code, observability, and robust deployment automation.

Key Responsibilities:
• Architect, provision, and maintain resilient cloud infrastructure on AWS using Terraform.
• Manage scalable, secure production Kubernetes clusters.
• Build automated CI/CD deployment pipelines for continuous delivery.
• Implement proactive system observability and alerting using Prometheus and Grafana.
• Ensure security hardening and high availability across Linux server fleets.

Required Qualifications:
• 5+ years of infrastructure or DevOps engineering experience.
• Hands-on mastery of Kubernetes container orchestration.
• Deep experience with AWS cloud services.
• Proven track record using Terraform for Infrastructure as Code.
• Strong foundation in Linux administration and automated CI/CD workflows.

Preferred Qualifications:
• Experience setting up Prometheus and Grafana dashboards.
• Scripting proficiency in Python or Bash.
• Docker containerization background."""
    },
    {
        "id": "job_nlp",
        "title": "Machine Learning & NLP Application Developer",
        "department": "AI & Data Solutions",
        "experience_level": "Mid-Senior",
        "min_experience_years": 3.0,
        "required_skills": ["python", "pytorch", "nlp", "scikit-learn", "rest apis"],
        "preferred_skills": ["transformers", "huggingface", "fastapi", "docker"],
        "optional_certifications": ["AWS Certified Machine Learning"],
        "raw_description": """Machine Learning & NLP Application Developer

About the Role:
We are looking for a rockstar Machine Learning and NLP Developer to build state-of-the-art natural language processing pipelines and intelligent APIs. You will work on cutting-edge transformer models, entity extraction, and semantic search systems.

Key Responsibilities:
• Train, fine-tune, and evaluate deep learning models using PyTorch and Hugging Face Transformers.
• Build end-to-end NLP pipelines including entity recognition, text normalization, and semantic embeddings.
• Package machine learning pipelines into production-ready REST APIs.
• Implement model validation, bias mitigation, and data quality checks.

Required Qualifications:
• 3+ years of experience developing machine learning applications in Python.
• Strong practical experience with PyTorch and NLP libraries.
• Solid background with Scikit-learn for traditional modeling and evaluation.
• Experience exposing models via REST APIs.

Preferred Qualifications:
• Experience with Hugging Face transformers and dense embeddings.
• Hands-on familiarity with FastAPI and Docker containerization."""
    }
]

def generate_sample_files(target_dir: Path):
    """Generates synthetic sample PDF, DOCX, and TXT files for download and testing."""
    target_dir.mkdir(parents=True, exist_ok=True)
    
    for cand in CANDIDATES_DATA:
        filename = cand["filename"]
        file_path = target_dir / filename
        text = cand["text"]
        
        if filename.endswith(".pdf"):
            c = canvas.Canvas(str(file_path), pagesize=letter)
            width, height = letter
            y = height - 40
            for line in text.split("\n"):
                if y < 40:
                    c.showPage()
                    y = height - 40
                c.drawString(40, y, line[:95])
                y -= 14
            c.save()
            
        elif filename.endswith(".docx"):
            doc = docx.Document()
            for line in text.split("\n"):
                doc.add_paragraph(line)
            doc.save(str(file_path))
            
        elif filename.endswith(".txt"):
            file_path.write_text(text, encoding="utf-8")
            
    print(f"Generated {len(CANDIDATES_DATA)} synthetic resume files in {target_dir}")
