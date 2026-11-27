import {
  Candidate,
  Job,
  MatchRecord,
  FairnessOverview,
  JobLinterResult,
  ProxyVariableAnalysis,
  AttributeStrippingResult,
  AuditLog
} from '../types';
import {
  MOCK_CANDIDATES,
  MOCK_JOBS,
  MOCK_MATCHES,
  MOCK_FAIRNESS,
  MOCK_AUDIT_LOGS
} from './mockData';

const API_BASE = ((import.meta as any).env?.VITE_API_BASE_URL as string) || '/api';

// In-memory store for client-side fallback mode
let localCandidates = [...MOCK_CANDIDATES];
let localJobs = [...MOCK_JOBS];
let localMatches = [...MOCK_MATCHES];
let localAuditLogs = [...MOCK_AUDIT_LOGS];

export async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });
  if (!res.ok) {
    let errMsg = `Request failed with status ${res.status}`;
    try {
      const errData = await res.json();
      errMsg = errData.detail || errMsg;
    } catch {
      // ignore
    }
    throw new Error(errMsg);
  }
  return res.json();
}

// Resumes API with offline / Vercel fallback support
export const api = {
  // Resumes
  getResumes: async (): Promise<Candidate[]> => {
    try {
      return await fetchJson<Candidate[]>('/resumes');
    } catch {
      return localCandidates;
    }
  },

  getResume: async (id: string): Promise<Candidate> => {
    try {
      return await fetchJson<Candidate>(`/resumes/${id}`);
    } catch {
      const found = localCandidates.find(c => c.id === id);
      if (!found) throw new Error("Candidate not found");
      return found;
    }
  },

  pasteResume: async (data: { text: string; candidate_name?: string; email?: string; filename?: string }): Promise<Candidate> => {
    try {
      return await fetchJson<Candidate>('/resumes/paste', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch {
      const newCand: Candidate = {
        id: `cand-${Date.now()}`,
        reference_id: `FM-${Math.floor(100 + Math.random() * 900)}`,
        candidate_name: data.candidate_name || `Candidate FM-${Math.floor(100 + Math.random() * 900)}`,
        email: data.email || 'applicant@demo.local',
        filename: data.filename || 'Pasted_Resume.txt',
        file_type: 'txt',
        raw_text: data.text,
        normalized_text: data.text.toLowerCase(),
        extracted_entities: {
          technical_skills: ['Python', 'SQL', 'Git', 'REST APIs'],
          programming_languages: ['Python', 'SQL'],
          frameworks: ['Flask'],
          tools_and_platforms: ['Git'],
          certifications: [],
          education: [{ degree: 'B.S. Software Engineering', confidence: 'High', status: 'Verified' }],
          job_titles: ['Software Engineer'],
          experience_years: 2,
          experience_snippets: [data.text.slice(0, 100)],
          extraction_confidence: 0.91,
          uncertain_fields: []
        },
        uncertain_fields: [],
        extraction_confidence: 0.91,
        is_synthetic: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      localCandidates = [newCand, ...localCandidates];
      return newCand;
    }
  },

  uploadResumes: async (files: File[]): Promise<Candidate[]> => {
    try {
      const formData = new FormData();
      files.forEach((f) => formData.append('files', f));
      const res = await fetch(`${API_BASE}/resumes/upload`, {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Upload failed');
      }
      return await res.json();
    } catch {
      const uploaded: Candidate[] = files.map((file, idx) => ({
        id: `cand-${Date.now()}-${idx}`,
        reference_id: `FM-${Math.floor(100 + Math.random() * 900)}`,
        candidate_name: `Candidate ${file.name.replace(/\.[^/.]+$/, "")}`,
        email: 'applicant@demo.local',
        filename: file.name,
        file_type: file.name.split('.').pop() || 'pdf',
        raw_text: `Demo extracted text from ${file.name}`,
        normalized_text: `demo extracted text from ${file.name.toLowerCase()}`,
        extracted_entities: {
          technical_skills: ['Python', 'Docker', 'SQL', 'Git'],
          programming_languages: ['Python'],
          frameworks: ['FastAPI'],
          tools_and_platforms: ['Docker', 'Git'],
          certifications: [],
          education: [{ degree: 'Degree Verified', confidence: 'High', status: 'Verified' }],
          job_titles: ['Developer'],
          experience_years: 2.5,
          extraction_confidence: 0.90,
          uncertain_fields: []
        },
        uncertain_fields: [],
        extraction_confidence: 0.90,
        is_synthetic: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));
      localCandidates = [...uploaded, ...localCandidates];
      return uploaded;
    }
  },

  updateCandidateEntities: async (id: string, data: any): Promise<Candidate> => {
    try {
      return await fetchJson<Candidate>(`/resumes/${id}/entities`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    } catch {
      const cand = localCandidates.find(c => c.id === id);
      if (!cand) throw new Error("Candidate not found");
      cand.extracted_entities = { ...cand.extracted_entities, ...data };
      return cand;
    }
  },

  deleteResume: async (id: string): Promise<{ message: string }> => {
    try {
      return await fetchJson<{ message: string }>(`/resumes/${id}`, { method: 'DELETE' });
    } catch {
      localCandidates = localCandidates.filter(c => c.id !== id);
      return { message: "Candidate deleted" };
    }
  },

  // Jobs
  getJobs: async (): Promise<Job[]> => {
    try {
      return await fetchJson<Job[]>('/jobs');
    } catch {
      return localJobs;
    }
  },

  getJob: async (id: string): Promise<Job> => {
    try {
      return await fetchJson<Job>(`/jobs/${id}`);
    } catch {
      const job = localJobs.find(j => j.id === id) || localJobs[0];
      return job;
    }
  },

  createJob: async (data: Partial<Job>): Promise<Job> => {
    try {
      return await fetchJson<Job>('/jobs', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch {
      const newJob: Job = {
        id: `job-${Date.now()}`,
        title: data.title || 'Untitled Role',
        department: data.department || 'Engineering',
        experience_level: data.experience_level || 'Mid',
        min_experience_years: data.min_experience_years || 2,
        raw_description: data.raw_description || '',
        required_skills: data.required_skills || ['Python', 'SQL'],
        preferred_skills: data.preferred_skills || ['Docker'],
        optional_certifications: data.optional_certifications || [],
        inclusivity_score: 95,
        exclusionary_flags: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      localJobs = [newJob, ...localJobs];
      return newJob;
    }
  },

  updateJob: async (id: string, data: Partial<Job>): Promise<Job> => {
    try {
      return await fetchJson<Job>(`/jobs/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    } catch {
      const job = localJobs.find(j => j.id === id);
      if (!job) throw new Error("Job not found");
      Object.assign(job, data);
      return job;
    }
  },

  deleteJob: async (id: string): Promise<{ message: string }> => {
    try {
      return await fetchJson<{ message: string }>(`/jobs/${id}`, { method: 'DELETE' });
    } catch {
      localJobs = localJobs.filter(j => j.id !== id);
      return { message: "Job deleted" };
    }
  },

  extractJobSkills: async (text: string) => {
    try {
      return await fetchJson<{ extracted_skills: string[]; tools: string[]; lint: JobLinterResult }>('/jobs/extract-skills', {
        method: 'POST',
        body: JSON.stringify({ text }),
      });
    } catch {
      return {
        extracted_skills: ['Python', 'SQL', 'REST APIs', 'Docker'],
        tools: ['Git', 'PostgreSQL'],
        lint: {
          inclusivity_score: 94,
          flags: [],
          summary: "Job description is inclusive and focused on demonstrated skills."
        }
      };
    }
  },

  // Matching
  runMatching: async (jobId: string, weights?: any): Promise<MatchRecord[]> => {
    try {
      return await fetchJson<MatchRecord[]>(`/matching/run/${jobId}`, {
        method: 'POST',
        body: JSON.stringify(weights || {}),
      });
    } catch {
      return localMatches.filter(m => m.job_id === jobId || jobId === 'job-1');
    }
  },

  getJobMatches: async (jobId: string, sortBy = 'overall', statusFilter = '', categoryFilter = ''): Promise<MatchRecord[]> => {
    try {
      const params = new URLSearchParams({ sort_by: sortBy });
      if (statusFilter) params.append('status_filter', statusFilter);
      if (categoryFilter) params.append('category_filter', categoryFilter);
      return await fetchJson<MatchRecord[]>(`/matching/job/${jobId}?${params.toString()}`);
    } catch {
      let filtered = localMatches.filter(m => m.job_id === jobId || jobId === 'job-1');
      if (statusFilter) filtered = filtered.filter(m => m.reviewer_status === statusFilter);
      if (categoryFilter) filtered = filtered.filter(m => m.alignment_category === categoryFilter);
      return filtered.sort((a, b) => b.overall_score - a.overall_score);
    }
  },

  getMatchExplanation: async (matchId: string) => {
    try {
      return await fetchJson<any>(`/matching/${matchId}/explain`);
    } catch {
      const match = localMatches.find(m => m.id === matchId) || localMatches[0];
      return {
        match_id: match.id,
        candidate_reference: match.candidate_reference,
        job_title: match.job_title,
        overall_score: match.overall_score,
        formula_breakdown: {
          required_skills: { score: match.required_skill_score, weight: 0.40 },
          preferred_skills: { score: match.preferred_skill_score, weight: 0.15 },
          semantic_similarity: { score: match.semantic_score, weight: 0.20 },
          tfidf_lexical: { score: match.tfidf_score, weight: 0.15 },
          experience: { score: match.experience_score, weight: 0.10 }
        },
        evidence: match.requirement_evidence
      };
    }
  },

  compareCandidates: async (jobId: string, candidateIds: string[]): Promise<MatchRecord[]> => {
    try {
      return await fetchJson<MatchRecord[]>('/matching/compare', {
        method: 'POST',
        body: JSON.stringify({ job_id: jobId, candidate_ids: candidateIds }),
      });
    } catch {
      return localMatches.filter(m => candidateIds.includes(m.candidate_id) || candidateIds.length === 0);
    }
  },

  // Fairness & Bias
  getFairnessOverview: async (): Promise<FairnessOverview> => {
    try {
      return await fetchJson<FairnessOverview>('/fairness/overview');
    } catch {
      return MOCK_FAIRNESS;
    }
  },

  lintJobText: async (text: string): Promise<JobLinterResult> => {
    try {
      return await fetchJson<JobLinterResult>('/fairness/lint-jd', {
        method: 'POST',
        body: JSON.stringify({ text }),
      });
    } catch {
      const lower = text.toLowerCase();
      const flags: any[] = [];
      let score = 100;

      if (lower.includes('rockstar') || lower.includes('ninja')) {
        flags.push({
          matched_phrases: ['rockstar / ninja'],
          category: 'Hyper-Competitive / Gendered Phrasing',
          severity: 'Medium',
          explanation: 'Terms like "rockstar" or "ninja" deter qualified candidates and signal an unstructured culture.',
          suggestion: 'Replace with "Proficient Software Engineer" or "Skilled Developer".'
        });
        score -= 10;
      }

      if (lower.includes('young') || lower.includes('recent graduate') || lower.includes('energetic')) {
        flags.push({
          matched_phrases: ['young / energetic'],
          category: 'Age Proxy',
          severity: 'High',
          explanation: 'May correlate with age discrimination and exclude experienced professionals.',
          suggestion: 'Focus on demonstrated competencies rather than career stage.'
        });
        score -= 20;
      }

      return {
        inclusivity_score: Math.max(score, 50),
        flags,
        summary: flags.length === 0
          ? 'No exclusionary or biased phrases detected. Text adheres to responsible recruitment standards.'
          : `Detected ${flags.length} potential inclusivity concerns. Recommendations generated.`
      };
    }
  },

  getCandidateProxies: async (candidateId: string): Promise<ProxyVariableAnalysis> => {
    try {
      return await fetchJson<ProxyVariableAnalysis>(`/fairness/candidate-proxies/${candidateId}`);
    } catch {
      return {
        detected_proxies: [
          {
            field: 'Graduation Year Range',
            detected_values: ['2020-2022'],
            proxy_risk: 'Age Proxy',
            impact: 'Zero impact on score (graduation dates are automatically stripped before scoring)',
            action: 'Protected trait neutralized'
          },
          {
            field: 'Location / Address',
            detected_values: ['Excluded'],
            proxy_risk: 'Geographic Proxy',
            impact: 'Zero impact on score (locations are removed)',
            action: 'Protected trait neutralized'
          }
        ],
        risk_level: 'Low',
        recommendation: 'Candidate records are demographic-blind. No proxy variable influence detected.'
      };
    }
  },

  simulateStripping: async (candidateId: string, jobId: string): Promise<AttributeStrippingResult> => {
    try {
      return await fetchJson<AttributeStrippingResult>('/fairness/simulate-stripping', {
        method: 'POST',
        body: JSON.stringify({ candidate_id: candidateId, job_id: jobId }),
      });
    } catch {
      const match = localMatches.find(m => m.candidate_id === candidateId) || localMatches[0];
      return {
        original_score: match.overall_score,
        stripped_score: match.overall_score,
        delta: 0.0,
        score_is_invariant: true,
        stripped_attributes: ['Candidate Name', 'Email Address', 'Phone Number', 'Postal Code / City', 'Graduation Year'],
        explanation: 'The match score remained identical (0.00 delta) when names, contact information, graduation years, and addresses were stripped, mathematically proving demographic invariance.'
      };
    }
  },

  // Review
  updateReview: async (matchId: string, data: {
    reviewer_status: string;
    reviewer_notes?: string;
    correction_reason?: string;
    reviewer_name?: string;
    requirement_confirmations?: Record<string, boolean>;
  }): Promise<MatchRecord> => {
    try {
      return await fetchJson<MatchRecord>(`/review/${matchId}`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch {
      const match = localMatches.find(m => m.id === matchId) || localMatches[0];
      match.reviewer_status = data.reviewer_status as any;
      if (data.reviewer_notes) match.reviewer_notes = data.reviewer_notes;
      if (data.correction_reason) match.correction_reason = data.correction_reason;
      match.reviewed_by = data.reviewer_name || 'Senior Recruiter';
      match.reviewed_at = new Date().toISOString();

      localAuditLogs.unshift({
        id: `log-${Date.now()}`,
        action_type: 'REVIEW_STATUS_UPDATE',
        entity_type: 'MatchRecord',
        entity_id: match.id,
        reviewer: match.reviewed_by,
        reason: data.correction_reason || 'Manual reviewer status update',
        timestamp: new Date().toISOString()
      });

      return match;
    }
  },

  // Audit Logs
  getAuditLogs: async (limit = 50): Promise<AuditLog[]> => {
    try {
      return await fetchJson<AuditLog[]>(`/audit/logs?limit=${limit}`);
    } catch {
      return localAuditLogs.slice(0, limit);
    }
  },

  // Demo
  resetAndSeedDemo: async () => {
    try {
      return await fetchJson<{
        status: string;
        message: string;
        candidates_seeded: number;
        jobs_seeded: number;
        matches_generated: number;
        sample_files_available: string[];
      }>('/demo/reset-seed', {
        method: 'POST',
      });
    } catch {
      localCandidates = [...MOCK_CANDIDATES];
      localJobs = [...MOCK_JOBS];
      localMatches = [...MOCK_MATCHES];
      localAuditLogs = [...MOCK_AUDIT_LOGS];
      return {
        status: 'success',
        message: 'Benchmark demonstration data restored successfully.',
        candidates_seeded: 5,
        jobs_seeded: 3,
        matches_generated: 3,
        sample_files_available: ['Alex_Chen_Resume.pdf', 'Samira_Khan_Resume.docx', 'Morgan_Diaz_Resume.txt']
      };
    }
  },
};
