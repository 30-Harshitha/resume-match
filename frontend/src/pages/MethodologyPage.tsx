import React from 'react';
import {
  BookOpen,
  Cpu,
  Brain,
  Scale,
  ShieldCheck,
  Code2,
  FileText,
  AlertTriangle,
  Lock,
  ArrowRight
} from 'lucide-react';
import { Navbar } from '../components/Navbar';

export const MethodologyPage: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col bg-canvas overflow-y-auto">
      <Navbar
        title="Methodology, Architecture & Responsible AI Standards"
        subtitle="Comprehensive technical documentation explaining the algorithms, scoring formulas, and ethical boundaries of FairMatch AI"
      />

      <div className="p-8 space-y-10 max-w-5xl mx-auto w-full">
        {/* Architecture Diagram Overview */}
        <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center space-x-2 text-teal-600">
            <Cpu className="w-5 h-5" />
            <h2 className="text-xl font-bold text-navy-950 tracking-tight">End-to-End System Processing Flow</h2>
          </div>

          <div className="p-5 rounded-xl bg-slate-900 text-slate-200 font-mono text-xs leading-relaxed overflow-x-auto space-y-2 border border-slate-800">
            <div className="text-teal-400 font-bold">// FairMatch AI Pipeline Flowchart</div>
            <div>[Resume Upload: PDF / DOCX / TXT]</div>
            <div className="pl-4">│  1. Ingestion: PyMuPDF / python-docx normalization</div>
            <div className="pl-4">▼</div>
            <div>[spaCy NER + Rule-Augmented PhraseMatcher]</div>
            <div className="pl-4">│  2. Extract: Technical Skills, Frameworks, Certifications, Degrees, Experience</div>
            <div className="pl-4">▼</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-teal-300">
              <div className="border border-teal-500/30 p-2 rounded">
                <strong>Branch A: Lexical TF-IDF</strong><br />
                - N-gram (1,2) Vectorizer<br />
                - Cosine Similarity & Inner Dot Product<br />
                - Top contributing keyword breakdown
              </div>
              <div className="border border-violet-500/30 p-2 rounded text-violet-300">
                <strong>Branch B: Semantic Sentence Embeddings</strong><br />
                - all-MiniLM-L6-v2 (384-d vectors)<br />
                - Requirement-to-sentence dot product<br />
                - Contextual & transferable skills
              </div>
            </div>
            <div className="pl-4">▼</div>
            <div>[Composite Transparent Matching Formula]</div>
            <div className="pl-4">│  Score = 0.40*Req + 0.15*Pref + 0.20*Sem + 0.15*TFIDF + 0.10*Exp</div>
            <div className="pl-4">▼</div>
            <div>[Explainable AI Snippet Inspection + Proxy Bias Audit]</div>
            <div className="pl-4">▼</div>
            <div className="text-emerald-400 font-bold">[Human Recruiter Review: The Human Makes the Hiring Decision]</div>
          </div>
        </section>

        {/* Section 1: Named Entity Recognition */}
        <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 text-teal-700">
            <FileText className="w-5 h-5" />
            <h2 className="text-xl font-extrabold text-navy-950 tracking-tight">1. Named Entity Recognition (NER)</h2>
          </div>
          <p className="text-xs text-slate-900 font-medium leading-relaxed">
            Resume parsing in FairMatch AI uses a rule-augmented pipeline built on <code>spaCy</code> (<code>en_core_web_sm</code>) supplemented by deterministic <code>PhraseMatcher</code> entity dictionaries. Rather than relying on simple regex substring searches, the model parses tokens, lemmatizes terms, and identifies entity boundaries.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <strong className="block text-navy-950 font-bold mb-1 text-sm">Entity Categories Extracted:</strong>
              <ul className="list-disc pl-4 space-y-1 text-slate-800 font-medium">
                <li>Programming Languages (Python, TypeScript, Go, etc.)</li>
                <li>Frameworks & Libraries (FastAPI, React, PyTorch, etc.)</li>
                <li>Tools & Cloud Platforms (Docker, AWS, Kubernetes, etc.)</li>
                <li>Academic Degrees & Certifications (B.S., CKA, etc.)</li>
                <li>Duration of Work Experience (Years & Date Spans)</li>
              </ul>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <strong className="block text-navy-950 font-bold mb-1 text-sm">Handling Uncertainty:</strong>
              <p className="text-slate-900 font-medium leading-relaxed">
                If an entity cannot be identified with high confidence, the system never invents missing information. Missing fields are explicitly tagged as <strong className="text-slate-950">"Not found — Needs review"</strong>, alerting recruiters to manually inspect the candidate dossier.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: TF-IDF and Cosine Similarity */}
        <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 text-teal-700">
            <Code2 className="w-5 h-5" />
            <h2 className="text-xl font-extrabold text-navy-950 tracking-tight">2. TF-IDF and Lexical Overlap</h2>
          </div>
          <p className="text-xs text-slate-900 font-medium leading-relaxed">
            Term Frequency-Inverse Document Frequency (TF-IDF) converts textual descriptions into sparse vector representations. It scores terms that are distinctive to the job and resume while downweighting ubiquitous English stop-words.
          </p>
          <div className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200 font-mono text-xs text-slate-950 font-semibold space-y-1">
            <div className="text-teal-800 font-bold">// Mathematical Formulation</div>
            <div>TF-IDF(t, d) = TF(t, d) × log((1 + N) / (1 + DF(t))) + 1</div>
            <div>Cosine Sim(u, v) = (u · v) / (||u||₂ × ||v||₂)</div>
          </div>
          <div className="p-4 rounded-xl bg-amber-50 border-2 border-amber-300 text-xs text-amber-950 font-medium">
            <strong className="font-bold">What Lexical Similarity Does NOT Mean:</strong> High TF-IDF simply means identical vocabulary was used. A candidate with different synonyms may have low TF-IDF but high practical capability. This is why FairMatch AI incorporates semantic embeddings.
          </div>
        </section>

        {/* Section 3: Semantic Embeddings */}
        <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 text-violet-700">
            <Brain className="w-5 h-5" />
            <h2 className="text-xl font-extrabold text-navy-950 tracking-tight">3. Contextual Semantic Embeddings</h2>
          </div>
          <p className="text-xs text-slate-900 font-medium leading-relaxed">
            We use <code>sentence-transformers</code> (model: <code>all-MiniLM-L6-v2</code>) to map sentences and individual job requirements into a 384-dimensional dense semantic space. In this space, conceptually related statements cluster together even when disparate words are chosen.
          </p>
          <div className="p-4 rounded-xl bg-violet-50/70 border-2 border-violet-200 text-xs text-violet-950 space-y-2">
            <strong className="block font-bold text-sm">Real-World Synonyms & Transferable Examples:</strong>
            <ul className="list-disc pl-4 space-y-1.5 text-slate-900 font-medium">
              <li><strong className="text-navy-950">Job Requirement:</strong> "REST API development" ↔ <strong className="text-teal-950">Resume Evidence:</strong> "Built backend endpoints using Flask and integrated external services" (Similarity ~ 0.74).</li>
              <li><strong className="text-navy-950">Job Requirement:</strong> "Container orchestration" ↔ <strong className="text-teal-950">Resume Evidence:</strong> "Engineered automated Kubernetes deployment manifests" (Similarity ~ 0.81).</li>
            </ul>
          </div>
        </section>

        {/* Section 4: Combined Matching Formula */}
        <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 text-teal-700">
            <Scale className="w-5 h-5" />
            <h2 className="text-xl font-extrabold text-navy-950 tracking-tight">4. The Combined Transparent Formula</h2>
          </div>
          <p className="text-xs text-slate-900 font-medium leading-relaxed">
            FairMatch AI rejects black-box scoring. The overall alignment score is calculated using an interpretable linear combination of verified evidence components:
          </p>
          <div className="p-4 rounded-xl bg-navy-950 text-white font-mono text-xs space-y-2">
            <div className="text-teal-300 font-bold">// Scoring Formula</div>
            <div className="text-sm font-bold">Score = [ 0.40 × C_required + 0.15 × C_preferred + 0.20 × S_semantic + 0.15 × S_tfidf + 0.10 × S_experience ] × 100</div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
            <div className="p-3.5 rounded-xl bg-emerald-100 border-2 border-emerald-300 text-emerald-950 font-medium">
              <strong className="font-bold block mb-0.5">Strong Evidence (≥75%):</strong> Robust textual evidence aligning with required skills and semantic context.
            </div>
            <div className="p-3.5 rounded-xl bg-amber-100 border-2 border-amber-300 text-amber-950 font-medium">
              <strong className="font-bold block mb-0.5">Partial Evidence (50–74%):</strong> Partial skill overlap or transferable concepts; requires human evaluation.
            </div>
            <div className="p-3.5 rounded-xl bg-slate-200 border-2 border-slate-300 text-slate-950 font-medium">
              <strong className="font-bold block mb-0.5">More Info Needed (&lt;50%):</strong> Significant unverified requirements in submitted text; invite candidate clarification.
            </div>
          </div>
        </section>

        {/* Section 5: Responsible AI & Data Rights */}
        <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 text-teal-700">
            <Lock className="w-5 h-5" />
            <h2 className="text-xl font-extrabold text-navy-950 tracking-tight">5. Data Privacy, Candidate Rights & Erasure</h2>
          </div>
          <div className="space-y-3 text-xs text-slate-900 font-medium leading-relaxed">
            <p>
              Candidates maintain full statutory rights over their personal data:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-900 font-medium">
              <li><strong className="font-bold text-slate-950">Right to Rectification:</strong> Recruiters and candidates can manually correct any extracted entity, degree, or skill.</li>
              <li><strong className="font-bold text-slate-950">Right to Erasure:</strong> Deleting a candidate permanently removes the original file, parsed tokens, and matching records.</li>
              <li><strong className="font-bold text-slate-950">Zero Third-Party Training:</strong> Customer resume data is never transmitted to third-party generative LLMs or used for external model training.</li>
              <li><strong className="font-bold text-slate-950">Segregated Fairness Evaluations:</strong> Any demographic fairness research is kept strictly isolated from candidate screening records.</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};
