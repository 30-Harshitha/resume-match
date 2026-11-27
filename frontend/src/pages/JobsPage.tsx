import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Plus,
  Trash2,
  Edit2,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ShieldAlert,
  ArrowRight,
  Layers,
  X
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { api } from '../services/api';
import { Job, JobLinterResult } from '../types';

export const JobsPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);

  // Job Modal State (Create / Edit)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDepartment, setFormDepartment] = useState('Engineering');
  const [formLevel, setFormLevel] = useState('Mid-Senior');
  const [formExpYears, setFormExpYears] = useState<number>(4);
  const [formDesc, setFormDesc] = useState('');
  const [formReqSkills, setFormReqSkills] = useState<string[]>([]);
  const [formPrefSkills, setFormPrefSkills] = useState<string[]>([]);
  const [reqInput, setReqInput] = useState('');
  const [prefInput, setPrefInput] = useState('');

  // Real-time lint state for modal
  const [lintResult, setLintResult] = useState<JobLinterResult | null>(null);
  const [linting, setLinting] = useState(false);

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      setLoading(true);
      const data = await api.getJobs();
      setJobs(data);
      if (data.length > 0 && !selectedJob) {
        setSelectedJob(data[0]);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingJobId(null);
    setFormTitle('');
    setFormDepartment('Engineering');
    setFormLevel('Senior');
    setFormExpYears(4);
    setFormDesc('');
    setFormReqSkills([]);
    setFormPrefSkills([]);
    setLintResult(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (job: Job) => {
    setEditingJobId(job.id);
    setFormTitle(job.title);
    setFormDepartment(job.department);
    setFormLevel(job.experience_level);
    setFormExpYears(job.min_experience_years);
    setFormDesc(job.raw_description);
    setFormReqSkills(job.required_skills || []);
    setFormPrefSkills(job.preferred_skills || []);
    setLintResult({
      inclusivity_score: job.inclusivity_score,
      flags: job.exclusionary_flags || [],
      summary: ''
    });
    setModalOpen(true);
  };

  const handleLintDescription = async (text: string) => {
    setFormDesc(text);
    if (!text.trim() || text.length < 20) {
      setLintResult(null);
      return;
    }
    try {
      setLinting(true);
      const res = await api.lintJobText(text);
      setLintResult(res);
    } catch (err) {
      // ignore
    } finally {
      setLinting(false);
    }
  };

  const handleExtractSkillsDraft = async () => {
    if (!formDesc.trim()) return;
    try {
      const res = await api.extractJobSkills(formDesc);
      const extracted = res.extracted_skills || [];
      // Distribute first 4 to required, rest to preferred if empty
      if (formReqSkills.length === 0) {
        setFormReqSkills(extracted.slice(0, 4));
        setFormPrefSkills(extracted.slice(4, 8));
      }
      if (res.lint) setLintResult(res.lint);
    } catch (err: any) {
      alert(err.message || 'Skill extraction failed');
    }
  };

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: formTitle,
        department: formDepartment,
        experience_level: formLevel,
        min_experience_years: formExpYears,
        raw_description: formDesc,
        required_skills: formReqSkills,
        preferred_skills: formPrefSkills,
      };

      if (editingJobId) {
        const updated = await api.updateJob(editingJobId, payload);
        setJobs(jobs.map(j => j.id === updated.id ? updated : j));
        setSelectedJob(updated);
      } else {
        const created = await api.createJob(payload);
        setJobs([created, ...jobs]);
        setSelectedJob(created);
      }
      setModalOpen(false);
    } catch (err: any) {
      alert(err.message || 'Failed to save job');
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!window.confirm('Delete this job description and its candidate match records?')) return;
    try {
      await api.deleteJob(jobId);
      const updated = jobs.filter(j => j.id !== jobId);
      setJobs(updated);
      setSelectedJob(updated.length > 0 ? updated[0] : null);
    } catch (err: any) {
      alert(err.message || 'Failed to delete job');
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-canvas overflow-y-auto">
      <Navbar
        title="Job Description Management & Inclusivity Linter"
        subtitle="Manage required skills, preview job criteria, and audit for exclusionary phrasing in real time"
      />

      <div className="p-8 space-y-6 max-w-7xl mx-auto w-full">
        {/* Actions bar */}
        <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div>
            <h2 className="text-base font-extrabold text-navy-950">Active Job Descriptions ({jobs.length})</h2>
            <p className="text-xs text-slate-700 font-medium mt-0.5">Each role defines clear separation between must-have and nice-to-have qualifications.</p>
          </div>
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm transition-all flex items-center space-x-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create New Job</span>
          </button>
        </div>

        {/* Content Layout: Jobs List + Job Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Job List */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3 h-[720px] flex flex-col">
            <span className="text-xs font-extrabold text-slate-950 uppercase tracking-wider pb-2 border-b border-slate-200 block">
              Configured Roles
            </span>

            <div className="space-y-2 overflow-y-auto flex-1 pr-1">
              {jobs.map((job) => {
                const isSelected = selectedJob?.id === job.id;
                return (
                  <div
                    key={job.id}
                    onClick={() => setSelectedJob(job)}
                    className={`p-4 rounded-xl border-2 text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'border-teal-500 bg-teal-50/50 shadow-xs ring-1 ring-teal-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 uppercase">{job.department}</span>
                      <span
                        className={`text-xs font-black px-2.5 py-0.5 rounded-full border ${
                          job.inclusivity_score >= 90
                            ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
                            : 'bg-amber-100 text-amber-950 border-amber-300'
                        }`}
                      >
                        Inclusivity: {job.inclusivity_score}%
                      </span>
                    </div>

                    <h4 className="text-sm font-black text-navy-950 mt-1.5">{job.title}</h4>

                    <div className="mt-2 flex items-center justify-between text-xs text-slate-700 font-medium">
                      <span>Must-haves: <strong className="text-slate-950 font-bold">{job.required_skills?.length || 0}</strong></span>
                      <span>Min Exp: <strong className="text-slate-950 font-bold">{job.min_experience_years} yrs</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Job Detail Inspector */}
          {selectedJob ? (
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6 h-[720px] overflow-y-auto">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-slate-200 text-slate-900 border border-slate-300">
                      {selectedJob.department}
                    </span>
                    <span className="text-xs text-teal-700 font-black">•</span>
                    <span className="text-xs text-slate-900 font-bold">Level: {selectedJob.experience_level}</span>
                    <span className="text-xs text-teal-700 font-black">•</span>
                    <span className="text-xs text-slate-900 font-bold">Min Exp: {selectedJob.min_experience_years} Years</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-navy-950 mt-1.5">{selectedJob.title}</h3>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleOpenEdit(selectedJob)}
                    className="px-3 py-1.5 rounded-lg border-2 border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-900 flex items-center space-x-1 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-teal-700" />
                    <span>Edit Job</span>
                  </button>
                  <button
                    onClick={() => handleDeleteJob(selectedJob.id)}
                    className="p-1.5 rounded-lg border-2 border-rose-300 text-rose-700 hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Inclusivity & Exclusionary Wording Linter Card */}
              <div className="p-4 rounded-xl border-2 border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-navy-950 uppercase tracking-wide flex items-center space-x-1.5">
                    <ShieldAlert className="w-4 h-4 text-teal-700" />
                    <span>Language Inclusivity Audit</span>
                  </span>
                  <span
                    className={`text-xs font-black px-3 py-1 rounded-full border ${
                      selectedJob.inclusivity_score >= 90
                        ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
                        : 'bg-amber-100 text-amber-950 border-amber-300'
                    }`}
                  >
                    Score: {selectedJob.inclusivity_score} / 100
                  </span>
                </div>

                {selectedJob.exclusionary_flags && selectedJob.exclusionary_flags.length > 0 ? (
                  <div className="space-y-2">
                    {selectedJob.exclusionary_flags.map((flag, idx) => (
                      <div key={idx} className="p-3.5 rounded-lg bg-amber-50 border-2 border-amber-300 text-xs text-amber-950 space-y-1">
                        <div className="flex items-center justify-between font-bold">
                          <span className="font-extrabold text-sm">Flagged: "{flag.matched_phrases.join(', ')}"</span>
                          <span className="text-xs uppercase font-black text-amber-950 bg-amber-200 px-2.5 py-0.5 rounded border border-amber-300">
                            {flag.category}
                          </span>
                        </div>
                        <p className="text-slate-900 leading-relaxed font-medium">{flag.explanation}</p>
                        <div className="text-teal-900 font-bold pt-0.5">
                          Suggested Revision: {flag.suggestion}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-emerald-950 bg-emerald-50 p-3.5 rounded-lg border-2 border-emerald-300 flex items-center space-x-2 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>No exclusionary or aggressive terms detected. Clear and inclusive criteria!</span>
                  </div>
                )}
              </div>

              {/* Skills Breakdown: Required vs Preferred */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Required Skills */}
                <div className="p-4 rounded-xl bg-teal-50/70 border-2 border-teal-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-teal-950 uppercase tracking-wide">
                      Must-Have Required Skills ({selectedJob.required_skills?.length || 0})
                    </span>
                    <span className="text-xs font-bold text-teal-900">40% Weight</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(selectedJob.required_skills || []).map((s, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-md text-xs font-bold bg-white text-teal-950 border border-teal-300 shadow-2xs">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Preferred Skills */}
                <div className="p-4 rounded-xl bg-violet-50/70 border-2 border-violet-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-violet-950 uppercase tracking-wide">
                      Nice-to-Have Preferred Skills ({selectedJob.preferred_skills?.length || 0})
                    </span>
                    <span className="text-xs font-bold text-violet-900">15% Weight</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(selectedJob.preferred_skills || []).map((s, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-md text-xs font-bold bg-white text-violet-950 border border-violet-300 shadow-2xs">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Full Raw Description Preview */}
              <div className="space-y-2">
                <span className="text-xs font-extrabold text-slate-950 uppercase tracking-wide block">
                  Full Job Description Text
                </span>
                <div className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200 text-xs text-slate-900 font-sans font-medium whitespace-pre-wrap leading-relaxed max-h-56 overflow-y-auto">
                  {selectedJob.raw_description}
                </div>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-2 bg-white rounded-2xl border-2 border-slate-200 p-12 text-center text-slate-700 font-bold text-sm">
              Select or create a job to view requirements and wording audit.
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Job Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border-2 border-slate-200 overflow-hidden my-8 animate-in fade-in">
            <div className="bg-navy-950 text-white px-6 py-4 flex items-center justify-between border-b border-navy-800">
              <h3 className="font-extrabold text-base text-white">{editingJobId ? 'Edit Job Description' : 'Create New Job'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-200 hover:text-white p-1 rounded-lg hover:bg-navy-850 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveJob} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-950 uppercase mb-1">Job Title</label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    required
                    placeholder="e.g. Senior Python Full-Stack Engineer"
                    className="w-full text-xs p-2.5 rounded-lg border-2 border-slate-300 text-slate-900 placeholder:text-slate-700 font-medium focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-950 uppercase mb-1">Department</label>
                  <input
                    type="text"
                    value={formDepartment}
                    onChange={(e) => setFormDepartment(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border-2 border-slate-300 text-slate-900 placeholder:text-slate-700 font-medium focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-950 uppercase mb-1">Experience Level</label>
                  <select
                    value={formLevel}
                    onChange={(e) => setFormLevel(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-lg border-2 border-slate-300 text-slate-900 font-semibold focus:ring-2 focus:ring-teal-500 bg-white"
                  >
                    <option value="Junior">Junior</option>
                    <option value="Mid-Level">Mid-Level</option>
                    <option value="Senior">Senior</option>
                    <option value="Lead / Staff">Lead / Staff</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-950 uppercase mb-1">Min Experience (Years)</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    value={formExpYears}
                    onChange={(e) => setFormExpYears(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs p-2.5 rounded-lg border-2 border-slate-300 text-slate-900 font-medium focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Raw Description & Real-Time Linter */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-950 uppercase">
                    Job Description Content
                  </label>
                  <button
                    type="button"
                    onClick={handleExtractSkillsDraft}
                    className="text-xs font-bold text-teal-800 hover:text-teal-900 flex items-center space-x-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Auto-Extract Skills from Text</span>
                  </button>
                </div>
                <textarea
                  rows={6}
                  value={formDesc}
                  onChange={(e) => handleLintDescription(e.target.value)}
                  placeholder="Paste or write job description. The inclusive language linter will automatically scan for exclusionary words..."
                  className="w-full text-xs p-3 rounded-lg border-2 border-slate-300 text-slate-900 placeholder:text-slate-700 font-sans font-medium focus:ring-2 focus:ring-teal-500"
                  required
                />
              </div>

              {/* Real-Time Lint Preview */}
              {lintResult && (
                <div className="p-3.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-xs space-y-2">
                  <div className="flex justify-between font-extrabold text-slate-950">
                    <span>Real-Time Inclusivity Score: {lintResult.inclusivity_score}%</span>
                    <span className="text-slate-800 font-bold">{lintResult.flags.length} issue(s) detected</span>
                  </div>
                  {lintResult.flags.map((flag, i) => (
                    <div key={i} className="text-amber-950 bg-amber-50 p-2.5 rounded border border-amber-300 text-xs font-medium">
                      <strong className="font-bold">{flag.category}:</strong> Flagged "{flag.matched_phrases.join(', ')}". {flag.suggestion}
                    </div>
                  ))}
                </div>
              )}

              {/* Required Skills Manager */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-teal-950 uppercase">
                  Required Must-Have Skills (Comma-separated or add below)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={reqInput}
                    onChange={(e) => setReqInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (reqInput.trim()) {
                          setFormReqSkills([...formReqSkills, reqInput.trim().toLowerCase()]);
                          setReqInput('');
                        }
                      }
                    }}
                    placeholder="Add required skill (e.g. python, fastapi)..."
                    className="flex-1 text-xs p-2 rounded-lg border-2 border-slate-300 text-slate-900 placeholder:text-slate-700 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (reqInput.trim()) {
                        setFormReqSkills([...formReqSkills, reqInput.trim().toLowerCase()]);
                        setReqInput('');
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {formReqSkills.map((s, idx) => (
                    <span key={idx} className="px-2.5 py-0.5 rounded text-xs bg-teal-100 text-teal-950 border border-teal-300 font-bold flex items-center space-x-1">
                      <span>{s}</span>
                      <button type="button" onClick={() => setFormReqSkills(formReqSkills.filter((_, i) => i !== idx))}>
                        <X className="w-3 h-3 text-teal-800 hover:text-teal-950" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Preferred Skills Manager */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-violet-950 uppercase">
                  Preferred Nice-to-Have Skills
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={prefInput}
                    onChange={(e) => setPrefInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (prefInput.trim()) {
                          setFormPrefSkills([...formPrefSkills, prefInput.trim().toLowerCase()]);
                          setPrefInput('');
                        }
                      }
                    }}
                    placeholder="Add preferred skill (e.g. docker, aws)..."
                    className="flex-1 text-xs p-2 rounded-lg border-2 border-slate-300 text-slate-900 placeholder:text-slate-700 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (prefInput.trim()) {
                        setFormPrefSkills([...formPrefSkills, prefInput.trim().toLowerCase()]);
                        setPrefInput('');
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-xs font-bold"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {formPrefSkills.map((s, idx) => (
                    <span key={idx} className="px-2.5 py-0.5 rounded text-xs bg-violet-100 text-violet-950 border border-violet-300 font-bold flex items-center space-x-1">
                      <span>{s}</span>
                      <button type="button" onClick={() => setFormPrefSkills(formPrefSkills.filter((_, i) => i !== idx))}>
                        <X className="w-3 h-3 text-violet-800 hover:text-violet-950" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t-2 border-slate-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-white border-2 border-slate-300 text-xs font-bold text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors"
                >
                  {editingJobId ? 'Save Changes' : 'Create Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
