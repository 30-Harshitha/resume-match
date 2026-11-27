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

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string) || '/api';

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

// Resumes API
export const api = {
  // Resumes
  getResumes: () => fetchJson<Candidate[]>('/resumes'),
  getResume: (id: string) => fetchJson<Candidate>(`/resumes/${id}`),
  pasteResume: (data: { text: string; candidate_name?: string; email?: string; filename?: string }) =>
    fetchJson<Candidate>('/resumes/paste', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  uploadResumes: async (files: File[]) => {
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
    return res.json() as Promise<Candidate[]>;
  },
  updateCandidateEntities: (id: string, data: any) =>
    fetchJson<Candidate>(`/resumes/${id}/entities`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteResume: (id: string) =>
    fetchJson<{ message: string }>(`/resumes/${id}`, {
      method: 'DELETE',
    }),

  // Jobs
  getJobs: () => fetchJson<Job[]>('/jobs'),
  getJob: (id: string) => fetchJson<Job>(`/jobs/${id}`),
  createJob: (data: Partial<Job>) =>
    fetchJson<Job>('/jobs', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateJob: (id: string, data: Partial<Job>) =>
    fetchJson<Job>(`/jobs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteJob: (id: string) =>
    fetchJson<{ message: string }>(`/jobs/${id}`, {
      method: 'DELETE',
    }),
  extractJobSkills: (text: string) =>
    fetchJson<{ extracted_skills: string[]; tools: string[]; lint: JobLinterResult }>('/jobs/extract-skills', {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),

  // Matching
  runMatching: (jobId: string, weights?: any) =>
    fetchJson<MatchRecord[]>(`/matching/run/${jobId}`, {
      method: 'POST',
      body: JSON.stringify(weights || {}),
    }),
  getJobMatches: (jobId: string, sortBy = 'overall', statusFilter = '', categoryFilter = '') => {
    const params = new URLSearchParams({ sort_by: sortBy });
    if (statusFilter) params.append('status_filter', statusFilter);
    if (categoryFilter) params.append('category_filter', categoryFilter);
    return fetchJson<MatchRecord[]>(`/matching/job/${jobId}?${params.toString()}`);
  },
  getMatchExplanation: (matchId: string) =>
    fetchJson<any>(`/matching/${matchId}/explain`),
  compareCandidates: (jobId: string, candidateIds: string[]) =>
    fetchJson<MatchRecord[]>('/matching/compare', {
      method: 'POST',
      body: JSON.stringify({ job_id: jobId, candidate_ids: candidateIds }),
    }),

  // Fairness & Bias
  getFairnessOverview: () => fetchJson<FairnessOverview>('/fairness/overview'),
  lintJobText: (text: string) =>
    fetchJson<JobLinterResult>('/fairness/lint-jd', {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
  getCandidateProxies: (candidateId: string) =>
    fetchJson<ProxyVariableAnalysis>(`/fairness/candidate-proxies/${candidateId}`),
  simulateStripping: (candidateId: string, jobId: string) =>
    fetchJson<AttributeStrippingResult>('/fairness/simulate-stripping', {
      method: 'POST',
      body: JSON.stringify({ candidate_id: candidateId, job_id: jobId }),
    }),

  // Review
  updateReview: (matchId: string, data: {
    reviewer_status: string;
    reviewer_notes?: string;
    correction_reason?: string;
    reviewer_name?: string;
    requirement_confirmations?: Record<string, boolean>;
  }) =>
    fetchJson<MatchRecord>(`/review/${matchId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Audit Logs
  getAuditLogs: (limit = 50) =>
    fetchJson<AuditLog[]>(`/audit/logs?limit=${limit}`),

  // Demo
  resetAndSeedDemo: () =>
    fetchJson<{
      status: string;
      message: string;
      candidates_seeded: number;
      jobs_seeded: number;
      matches_generated: number;
      sample_files_available: string[];
    }>('/demo/reset-seed', {
      method: 'POST',
    }),
};
