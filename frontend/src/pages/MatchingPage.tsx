import React, { useState, useEffect } from 'react';
import {
  GitCompare,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  SlidersHorizontal,
  Layers,
  FileCheck,
  Eye,
  CheckSquare,
  Square,
  RotateCcw
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ExplainableModal } from '../components/ExplainableModal';
import { CompareModal } from '../components/CompareModal';
import { HumanReviewModal } from '../components/HumanReviewModal';
import { api } from '../services/api';
import { Job, MatchRecord } from '../types';

export const MatchingPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [matchingRunning, setMatchingRunning] = useState(false);

  // Sorting and Filtering
  const [sortBy, setSortBy] = useState('overall');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Modals state
  const [explainMatch, setExplainMatch] = useState<MatchRecord | null>(null);
  const [reviewMatch, setReviewMatch] = useState<MatchRecord | null>(null);
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  // Weight sliders toggle
  const [showWeights, setShowWeights] = useState(false);
  const [wReq, setWReq] = useState(0.40);
  const [wPref, setWPref] = useState(0.15);
  const [wSem, setWSem] = useState(0.20);
  const [wTfidf, setWTfidf] = useState(0.15);
  const [wExp, setWExp] = useState(0.10);

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    if (selectedJobId) {
      loadMatches(selectedJobId);
    }
  }, [selectedJobId, sortBy, statusFilter, categoryFilter]);

  const loadJobs = async () => {
    try {
      setLoading(true);
      const jobsData = await api.getJobs();
      setJobs(jobsData);
      if (jobsData.length > 0) {
        setSelectedJobId(jobsData[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadMatches = async (jobId: string) => {
    try {
      setMatchingRunning(true);
      const data = await api.getJobMatches(jobId, sortBy, statusFilter, categoryFilter);
      setMatches(data);
    } catch (err) {
      console.error(err);
    } finally {
      setMatchingRunning(false);
    }
  };

  const handleRunRecompute = async () => {
    if (!selectedJobId) return;
    try {
      setMatchingRunning(true);
      const weights = {
        weight_required_skills: wReq,
        weight_preferred_skills: wPref,
        weight_semantic: wSem,
        weight_tfidf: wTfidf,
        weight_experience: wExp,
        semantic_threshold: 0.68
      };
      const data = await api.runMatching(selectedJobId, weights);
      setMatches(data);
    } catch (err: any) {
      alert(err.message || "Failed to recompute matches");
    } finally {
      setMatchingRunning(false);
    }
  };

  const toggleCompareCandidate = (id: string) => {
    if (selectedForCompare.includes(id)) {
      setSelectedForCompare(selectedForCompare.filter(c => c !== id));
    } else {
      if (selectedForCompare.length >= 3) {
        alert("You can compare up to 3 candidates simultaneously.");
        return;
      }
      setSelectedForCompare([...selectedForCompare, id]);
    }
  };

  const selectedJob = jobs.find(j => j.id === selectedJobId);
  const compareMatches = matches.filter(m => selectedForCompare.includes(m.candidate_id));

  return (
    <div className="flex-1 flex flex-col bg-canvas overflow-y-auto">
      <Navbar
        title="Candidate-Job Matching & Explainable Evidence"
        subtitle="Transparent multi-stage NLP ranking, evidence inspection, and side-by-side candidate comparison"
      />

      <div className="p-8 space-y-6 max-w-7xl mx-auto w-full">
        {/* Top Control Bar: Job Selector, Filters, Weight Sliders */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Job Selector */}
            <div className="flex-1 max-w-md space-y-1">
              <label className="text-xs font-bold text-slate-950 uppercase tracking-wide">
                Target Job Description
              </label>
              <select
                value={selectedJobId}
                onChange={(e) => {
                  setSelectedJobId(e.target.value);
                  setSelectedForCompare([]);
                }}
                className="w-full text-xs font-bold p-2.5 rounded-xl border-2 border-slate-300 text-slate-900 focus:ring-2 focus:ring-teal-500 bg-white"
              >
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title} ({job.department})
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Sort & Filter Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-950 uppercase tracking-wide block">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="text-xs p-2 rounded-lg border-2 border-slate-300 text-slate-900 font-semibold bg-white"
                >
                  <option value="overall">Overall Score</option>
                  <option value="required">Required Skills</option>
                  <option value="semantic">Semantic Similarity</option>
                  <option value="tfidf">TF-IDF Overlap</option>
                  <option value="experience">Experience</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-950 uppercase tracking-wide block">Review Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="text-xs p-2 rounded-lg border-2 border-slate-300 text-slate-900 font-semibold bg-white"
                >
                  <option value="">All Statuses</option>
                  <option value="Reviewed">Reviewed</option>
                  <option value="Needs Clarification">Needs Clarification</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-950 uppercase tracking-wide block">Evidence Tier</label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="text-xs p-2 rounded-lg border-2 border-slate-300 text-slate-900 font-semibold bg-white"
                >
                  <option value="">All Tiers</option>
                  <option value="Strong">Strong Evidence</option>
                  <option value="Partial">Partial Evidence</option>
                  <option value="More information">More Info Needed</option>
                </select>
              </div>

              <div className="pt-4 flex items-center space-x-2">
                <button
                  onClick={() => setShowWeights(!showWeights)}
                  className="px-3 py-2 rounded-lg border-2 border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-900 flex items-center space-x-1.5 transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-teal-700" />
                  <span>Weights</span>
                </button>

                {selectedForCompare.length > 0 && (
                  <button
                    onClick={() => setCompareModalOpen(true)}
                    className="px-4 py-2 rounded-lg bg-navy-950 text-white text-xs font-bold hover:bg-navy-900 shadow-sm flex items-center space-x-1.5 animate-pulse"
                  >
                    <GitCompare className="w-3.5 h-3.5 text-teal-300" />
                    <span>Compare ({selectedForCompare.length})</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Configurable Transparent Formula Sliders Drawer */}
          {showWeights && (
            <div className="pt-4 border-t-2 border-slate-200 p-4 bg-slate-50 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-extrabold text-navy-950 uppercase">Matching Formula Weight Calibration</span>
                  <p className="text-xs text-slate-700 font-medium mt-0.5">Current weights sum to {(wReq + wPref + wSem + wTfidf + wExp).toFixed(2)} (Target: 1.00)</p>
                </div>
                <button
                  onClick={handleRunRecompute}
                  className="px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors"
                >
                  Recompute Matches
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 pt-1">
                <div>
                  <label className="text-xs font-bold text-slate-900 block">Required Skills: {Math.round(wReq * 100)}%</label>
                  <input
                    type="range"
                    min="0.10"
                    max="0.60"
                    step="0.05"
                    value={wReq}
                    onChange={(e) => setWReq(parseFloat(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-900 block">Preferred Skills: {Math.round(wPref * 100)}%</label>
                  <input
                    type="range"
                    min="0.05"
                    max="0.30"
                    step="0.05"
                    value={wPref}
                    onChange={(e) => setWPref(parseFloat(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-900 block">Semantic Sim: {Math.round(wSem * 100)}%</label>
                  <input
                    type="range"
                    min="0.10"
                    max="0.40"
                    step="0.05"
                    value={wSem}
                    onChange={(e) => setWSem(parseFloat(e.target.value))}
                    className="w-full accent-violet-600"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-900 block">TF-IDF Lexical: {Math.round(wTfidf * 100)}%</label>
                  <input
                    type="range"
                    min="0.05"
                    max="0.30"
                    step="0.05"
                    value={wTfidf}
                    onChange={(e) => setWTfidf(parseFloat(e.target.value))}
                    className="w-full accent-slate-700"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-900 block">Experience: {Math.round(wExp * 100)}%</label>
                  <input
                    type="range"
                    min="0.05"
                    max="0.25"
                    step="0.05"
                    value={wExp}
                    onChange={(e) => setWExp(parseFloat(e.target.value))}
                    className="w-full accent-slate-600"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Ethical Decision Support Banner */}
        <div className="p-3.5 rounded-xl bg-slate-100 border-2 border-slate-200 text-xs text-slate-900 font-medium flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="font-extrabold text-navy-950">Ethical Decision Support Notice:</span>
            <span>All rankings below reflect algorithmic evidence matching, not hiring decisions. Candidates are categorized neutrally.</span>
          </div>
          <span className="text-xs text-slate-900 font-mono font-bold">Total Candidates: {matches.length}</span>
        </div>

        {/* Candidate Match Records List */}
        <div className="space-y-4">
          {matches.map((m) => {
            const isComparing = selectedForCompare.includes(m.candidate_id);
            return (
              <div
                key={m.id}
                className="bg-white rounded-2xl border-2 border-slate-200 shadow-xs hover:border-slate-300 transition-all p-6 space-y-4"
              >
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => toggleCompareCandidate(m.candidate_id)}
                      className="text-slate-700 hover:text-navy-950 transition-colors"
                      title={isComparing ? 'Remove from comparison' : 'Add to side-by-side comparison'}
                    >
                      {isComparing ? (
                        <CheckSquare className="w-5 h-5 text-teal-700" />
                      ) : (
                        <Square className="w-5 h-5" />
                      )}
                    </button>

                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-mono font-black px-2.5 py-0.5 rounded bg-navy-950 text-teal-300">
                          {m.candidate_reference}
                        </span>
                        <span className="text-xs text-slate-950 font-bold">{m.candidate_name}</span>
                        <span className="text-teal-600 font-black">•</span>
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                            m.reviewer_status === 'Reviewed'
                              ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
                              : m.reviewer_status === 'Needs Clarification'
                              ? 'bg-amber-100 text-amber-950 border-amber-300'
                              : 'bg-slate-200 text-slate-900 border border-slate-300'
                          }`}
                        >
                          Status: {m.reviewer_status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Alignment Badge & Overall Score */}
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className="text-2xl font-black text-navy-950">{m.overall_score}%</div>
                      <span
                        className={`text-xs font-black px-2.5 py-0.5 rounded-full border ${
                          m.overall_score >= 75
                            ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
                            : m.overall_score >= 50
                            ? 'bg-amber-100 text-amber-950 border-amber-300'
                            : 'bg-slate-200 text-slate-900 border border-slate-300'
                        }`}
                      >
                        {m.alignment_category}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Score Breakdown Bars */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 border-t-2 border-slate-100 text-xs">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-800 font-semibold">Required Skills</span>
                      <span className="font-extrabold text-teal-800">{m.required_skill_score}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-teal-600 h-full rounded-full" style={{ width: `${m.required_skill_score}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-800 font-semibold">Preferred Skills</span>
                      <span className="font-extrabold text-teal-800">{m.preferred_skill_score}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-teal-500 h-full rounded-full" style={{ width: `${m.preferred_skill_score}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-800 font-semibold">Semantic Sim</span>
                      <span className="font-extrabold text-violet-800">{m.semantic_score}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-violet-600 h-full rounded-full" style={{ width: `${m.semantic_score}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-800 font-semibold">TF-IDF Lexical</span>
                      <span className="font-extrabold text-slate-950">{m.tfidf_score}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-slate-700 h-full rounded-full" style={{ width: `${m.tfidf_score}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-800 font-semibold">Experience Score</span>
                      <span className="font-extrabold text-slate-950">{m.experience_score}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-slate-600 h-full rounded-full" style={{ width: `${m.experience_score}%` }}></div>
                    </div>
                  </div>
                </div>

                {/* Matched & Missing Skills Tags */}
                <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
                  <span className="text-slate-950 font-bold">Matched:</span>
                  {m.matched_skills.map((s, i) => (
                    <span key={i} className="px-2.5 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-950 border border-emerald-300">
                      {s}
                    </span>
                  ))}

                  {m.missing_skills.length > 0 && (
                    <>
                      <span className="text-rose-950 font-bold ml-2">Unverified in text:</span>
                      {m.missing_skills.map((s, i) => (
                        <span key={i} className="px-2.5 py-0.5 rounded text-xs font-bold bg-rose-50 text-rose-950 border border-rose-300">
                          {s}
                        </span>
                      ))}
                    </>
                  )}
                </div>

                {/* Transferable Skills Detected Callout */}
                {m.transferable_skills && m.transferable_skills.length > 0 && (
                  <div className="p-3 rounded-lg bg-violet-50/80 border-2 border-violet-200 text-xs text-violet-950 flex items-center space-x-2 font-medium">
                    <Sparkles className="w-4 h-4 text-violet-700 shrink-0" />
                    <span>
                      Transferable Capability: <strong className="font-bold text-violet-950">{m.transferable_skills[0].candidate_skill}</strong> connects to <strong className="font-bold text-violet-950">{m.transferable_skills[0].job_requirement}</strong> via {m.transferable_skills[0].relationship}.
                    </span>
                  </div>
                )}

                {/* Recruiter Notes if present */}
                {m.reviewer_notes && (
                  <div className="p-3 rounded-lg bg-amber-50 border-2 border-amber-300 text-xs text-amber-950">
                    <strong className="font-bold">Recruiter Assessment Note:</strong> {m.reviewer_notes}
                  </div>
                )}

                {/* Actions Footer */}
                <div className="pt-3 border-t-2 border-slate-100 flex items-center justify-between">
                  <div className="text-xs text-slate-700 font-medium">
                    Confidence: <strong className="font-bold text-slate-950">High</strong> • No demographic variables used
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setExplainMatch(m)}
                      className="px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-950 text-xs font-bold border-2 border-teal-300 flex items-center space-x-1 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5 text-teal-700" />
                      <span>Why This Match?</span>
                    </button>

                    <button
                      onClick={() => setReviewMatch(m)}
                      className="px-3.5 py-1.5 rounded-lg bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-xs flex items-center space-x-1 transition-colors"
                    >
                      <FileCheck className="w-3.5 h-3.5 text-teal-300" />
                      <span>Human Review</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Explainable Modal */}
      {explainMatch && (
        <ExplainableModal
          match={explainMatch}
          onClose={() => setExplainMatch(null)}
          onUpdated={() => loadMatches(selectedJobId)}
        />
      )}

      {/* Side-by-side Compare Modal */}
      {compareModalOpen && (
        <CompareModal
          matches={compareMatches}
          onClose={() => setCompareModalOpen(false)}
        />
      )}

      {/* Human Review Modal */}
      {reviewMatch && (
        <HumanReviewModal
          match={reviewMatch}
          onClose={() => setReviewMatch(null)}
          onSuccess={() => loadMatches(selectedJobId)}
        />
      )}
    </div>
  );
};
