import React, { useState } from 'react';
import { X, CheckCircle2, AlertCircle, HelpCircle, ArrowRight, ShieldCheck, Cpu, BookOpen, ThumbsUp, ThumbsDown } from 'lucide-react';
import { MatchRecord, RequirementEvidence } from '../types';
import { api } from '../services/api';

interface ExplainableModalProps {
  match: MatchRecord;
  onClose: () => void;
  onUpdated?: () => void;
}

export const ExplainableModal: React.FC<ExplainableModalProps> = ({ match, onClose, onUpdated }) => {
  const [confirmations, setConfirmations] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    (match.requirement_evidence || []).forEach(item => {
      if (item.recruiter_confirmed !== null && item.recruiter_confirmed !== undefined) {
        initial[item.requirement] = item.recruiter_confirmed;
      }
    });
    return initial;
  });
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const toggleConfirm = (req: string, val: boolean) => {
    setConfirmations(prev => ({
      ...prev,
      [req]: prev[req] === val ? null! : val
    }));
  };

  const handleSaveConfirmations = async () => {
    try {
      setSaving(true);
      await api.updateReview(match.id, {
        reviewer_status: match.reviewer_status,
        reviewer_notes: match.reviewer_notes,
        correction_reason: "Recruiter requirement evidence verification",
        requirement_confirmations: confirmations
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
      if (onUpdated) onUpdated();
    } catch (err: any) {
      alert(err.message || "Failed to update confirmations");
    } finally {
      setSaving(false);
    }
  };

  const getTechniqueBadge = (technique: string) => {
    switch (technique) {
      case 'Direct Lexical':
        return <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-950 border border-emerald-300">Direct Lexical</span>;
      case 'Semantic Similarity':
        return <span className="px-2 py-0.5 rounded text-xs font-bold bg-teal-100 text-teal-950 border border-teal-300">Semantic Embedding</span>;
      case 'Transferable Concept':
        return <span className="px-2 py-0.5 rounded text-xs font-bold bg-violet-100 text-violet-950 border border-violet-300">Transferable Concept</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-100 text-rose-950 border border-rose-300">Evidence Not Found</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full border-2 border-slate-200 overflow-hidden my-8 animate-in fade-in duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-navy-850 text-white px-6 py-5 flex items-center justify-between border-b border-navy-800">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-300">Explainable AI Audit</span>
              <span className="text-teal-400 font-bold">•</span>
              <span className="text-xs text-slate-100 font-semibold">Reference: {match.candidate_reference}</span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight mt-0.5 text-white">
              Why This Match? Breakdown for {match.job_title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-200 hover:text-white p-1 rounded-lg hover:bg-navy-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Important Educational Transparency Alert */}
          <div className="p-4 rounded-xl bg-teal-50 border-2 border-teal-200 flex items-start space-x-3 text-xs text-teal-950">
            <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-extrabold text-sm text-teal-950">Responsible NLP Matching Principle</div>
              <p className="leading-relaxed text-teal-950 font-medium">
                Scores represent mathematical text overlap and contextual sentence embeddings—they do <strong>not</strong> quantify human capability. Missing keywords must not be treated as proof of inability. Recruiter verification is required for every consequential hiring milestone.
              </p>
            </div>
          </div>

          {/* Component Scores Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-3 rounded-xl bg-white border-2 border-slate-200 text-center shadow-xs">
              <div className="text-xs font-bold text-slate-800 uppercase">Overall Match</div>
              <div className="text-2xl font-black text-navy-950 mt-0.5">{match.overall_score}%</div>
              <div className="text-xs font-semibold text-slate-800 font-bold mt-0.5">Composite Score</div>
            </div>
            <div className="p-3 rounded-xl bg-white border-2 border-slate-200 text-center shadow-xs">
              <div className="text-xs font-bold text-slate-800 uppercase">Required Skills</div>
              <div className="text-2xl font-black text-teal-800 mt-0.5">{match.required_skill_score}%</div>
              <div className="text-xs font-semibold text-slate-800 font-bold mt-0.5">Weight: 40%</div>
            </div>
            <div className="p-3 rounded-xl bg-white border-2 border-slate-200 text-center shadow-xs">
              <div className="text-xs font-bold text-slate-800 uppercase">Preferred Skills</div>
              <div className="text-2xl font-black text-teal-800 mt-0.5">{match.preferred_skill_score}%</div>
              <div className="text-xs font-semibold text-slate-800 font-bold mt-0.5">Weight: 15%</div>
            </div>
            <div className="p-3 rounded-xl bg-white border-2 border-slate-200 text-center shadow-xs">
              <div className="text-xs font-bold text-slate-800 uppercase">Semantic Embed</div>
              <div className="text-2xl font-black text-violet-800 mt-0.5">{match.semantic_score}%</div>
              <div className="text-xs font-semibold text-slate-800 font-bold mt-0.5">Weight: 20%</div>
            </div>
            <div className="p-3 rounded-xl bg-white border-2 border-slate-200 text-center shadow-xs">
              <div className="text-xs font-bold text-slate-800 uppercase">TF-IDF Lexical</div>
              <div className="text-2xl font-black text-slate-900 mt-0.5">{match.tfidf_score}%</div>
              <div className="text-xs font-semibold text-slate-800 font-bold mt-0.5">Weight: 15%</div>
            </div>
          </div>

          {/* Top Lexical Contributing Terms */}
          {match.tfidf_top_terms && match.tfidf_top_terms.length > 0 && (
            <div className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-1.5">
                  <Cpu className="w-4 h-4 text-slate-700" />
                  <span>Top Contributing TF-IDF Terms (Inner Dot Product)</span>
                </span>
                <span className="text-xs font-bold text-slate-700">Unigrams & Bigrams</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {match.tfidf_top_terms.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs bg-white border border-slate-300 text-slate-900 shadow-xs font-mono font-bold"
                  >
                    <span className="text-navy-950">{item.term}</span>
                    <span className="text-teal-800 font-sans font-black">+{item.contribution}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Transferable Skills Detected */}
          {match.transferable_skills && match.transferable_skills.length > 0 && (
            <div className="p-4 rounded-xl bg-violet-50/70 border-2 border-violet-200 space-y-2">
              <div className="text-xs font-extrabold text-violet-950 uppercase tracking-wide flex items-center space-x-1.5">
                <BookOpen className="w-4 h-4 text-violet-700" />
                <span>Transferable Skills & Concept Bridges</span>
              </div>
              <div className="space-y-1.5">
                {match.transferable_skills.map((t, idx) => (
                  <div key={idx} className="text-xs text-violet-950 font-medium flex items-center space-x-2 bg-white p-2.5 rounded-lg border border-violet-200 shadow-2xs">
                    <span className="font-bold px-2 py-0.5 rounded bg-violet-100 text-violet-950 border border-violet-300">{t.candidate_skill}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                    <span>{t.relationship} for requirement: <strong className="text-slate-950 font-bold">{t.job_requirement}</strong></span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Requirement-by-Requirement Evidence Table */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-950 tracking-tight flex items-center justify-between">
              <span>Requirement-Level Textual Evidence</span>
              <span className="text-xs font-bold text-slate-700">Recruiter verification controls enabled</span>
            </h3>

            <div className="space-y-3">
              {(match.requirement_evidence || []).map((reqItem, idx) => {
                const confirmed = confirmations[reqItem.requirement];
                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      confirmed === true
                        ? 'border-emerald-400 bg-emerald-50/40'
                        : confirmed === false
                        ? 'border-rose-400 bg-rose-50/40'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-extrabold text-sm text-slate-950">{reqItem.requirement}</span>
                        {getTechniqueBadge(reqItem.technique)}
                        <span className="text-xs text-slate-800 font-mono font-bold">
                          Sim: {Math.round(reqItem.similarity_score * 100)}%
                        </span>
                      </div>

                      {/* Recruiter confirmation toggles */}
                      <div className="flex items-center space-x-1.5">
                        <button
                          onClick={() => toggleConfirm(reqItem.requirement, true)}
                          title="Confirm requirement evidence"
                          className={`p-1.5 rounded-md text-xs flex items-center space-x-1 border font-bold transition-colors ${
                            confirmed === true
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-white text-slate-800 border-slate-300 hover:bg-emerald-50 hover:text-emerald-900'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span className="text-xs font-bold">Confirm</span>
                        </button>
                        <button
                          onClick={() => toggleConfirm(reqItem.requirement, false)}
                          title="Reject or flag requirement evidence"
                          className={`p-1.5 rounded-md text-xs flex items-center space-x-1 border font-bold transition-colors ${
                            confirmed === false
                              ? 'bg-rose-700 text-white border-rose-700'
                              : 'bg-white text-slate-800 border-slate-300 hover:bg-rose-50 hover:text-rose-900'
                          }`}
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                          <span className="text-xs font-bold">Dispute</span>
                        </button>
                      </div>
                    </div>

                    {/* Resume Evidence Snippet */}
                    <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-300 text-xs text-slate-950 font-medium font-sans leading-relaxed italic">
                      "{reqItem.evidence_snippet}"
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-xs text-slate-700">
                      <span>Extraction Confidence: <strong className="text-slate-950 font-bold">{reqItem.confidence}</strong></span>
                      {confirmed === true && <span className="text-emerald-900 font-bold">✓ Recruiter validated as relevant</span>}
                      {confirmed === false && <span className="text-rose-900 font-bold">✗ Recruiter marked as non-applicable</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 px-6 py-4 border-t-2 border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-800 font-bold">
            {saveSuccess && <span className="text-emerald-700 font-bold">✓ Human verification saved to audit trail!</span>}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleSaveConfirmations}
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving Verification...' : 'Save Recruiter Verification'}
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-white border-2 border-slate-300 hover:bg-slate-100 text-slate-900 text-xs font-bold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
