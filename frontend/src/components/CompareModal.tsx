import React from 'react';
import { X, Check, AlertCircle, ArrowRight, Shield } from 'lucide-react';
import { MatchRecord } from '../types';

interface CompareModalProps {
  matches: MatchRecord[];
  onClose: () => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({ matches, onClose }) => {
  if (matches.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full border border-slate-200 overflow-hidden my-6 animate-in fade-in duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-navy-950 to-navy-900 text-white px-6 py-5 flex items-center justify-between border-b border-navy-800">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-300">Candidate Comparison</span>
              <span className="text-teal-400 font-bold">•</span>
              <span className="text-xs text-slate-100 font-semibold">Comparing {matches.length} Candidates</span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight mt-0.5 text-white">
              Side-by-Side Match Evidence for {matches[0]?.job_title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-100 hover:text-white p-1 rounded-lg hover:bg-navy-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-x-auto max-h-[75vh]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 min-w-[700px]">
            {matches.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border-2 border-slate-200 p-5 bg-white flex flex-col justify-between space-y-4 shadow-sm"
              >
                {/* Header card info */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-navy-900 text-white">
                      {m.candidate_reference}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-bold ${
                        m.reviewer_status === 'Reviewed'
                          ? 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                          : m.reviewer_status === 'Needs Clarification'
                          ? 'bg-amber-100 text-amber-950 border border-amber-300'
                          : 'bg-slate-200 text-slate-900 border border-slate-300'
                      }`}
                    >
                      {m.reviewer_status}
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="text-3xl font-black text-navy-950">{m.overall_score}%</div>
                    <div className="text-xs font-bold text-slate-800 mt-0.5">{m.alignment_category}</div>
                  </div>
                </div>

                {/* Score component breakdown */}
                <div className="space-y-2 pt-2 border-t border-slate-200 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-800 font-semibold">Required Skills (40%):</span>
                    <span className="font-extrabold text-teal-800">{m.required_skill_score}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-teal-600 h-full rounded-full" style={{ width: `${m.required_skill_score}%` }}></div>
                  </div>

                  <div className="flex justify-between items-center pt-1">
                    <span className="text-slate-800 font-semibold">Preferred Skills (15%):</span>
                    <span className="font-extrabold text-teal-800">{m.preferred_skill_score}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-teal-500 h-full rounded-full" style={{ width: `${m.preferred_skill_score}%` }}></div>
                  </div>

                  <div className="flex justify-between items-center pt-1">
                    <span className="text-slate-800 font-semibold">Semantic Similarity (20%):</span>
                    <span className="font-extrabold text-violet-800">{m.semantic_score}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-violet-600 h-full rounded-full" style={{ width: `${m.semantic_score}%` }}></div>
                  </div>

                  <div className="flex justify-between items-center pt-1">
                    <span className="text-slate-800 font-semibold">TF-IDF Lexical (15%):</span>
                    <span className="font-extrabold text-slate-900">{m.tfidf_score}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-slate-700 h-full rounded-full" style={{ width: `${m.tfidf_score}%` }}></div>
                  </div>

                  <div className="flex justify-between items-center pt-1">
                    <span className="text-slate-800 font-semibold">Experience Alignment (10%):</span>
                    <span className="font-extrabold text-slate-900">{m.experience_score}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-slate-600 h-full rounded-full" style={{ width: `${m.experience_score}%` }}></div>
                  </div>
                </div>

                {/* Matched skills */}
                <div className="pt-2 border-t border-slate-200">
                  <div className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5">
                    Matched Skills ({m.matched_skills.length})
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {m.matched_skills.map((s, i) => (
                      <span key={i} className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-950 border border-emerald-300">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing skills */}
                {m.missing_skills.length > 0 && (
                  <div>
                    <div className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5">
                      Unverified in Text ({m.missing_skills.length})
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {m.missing_skills.map((s, i) => (
                        <span key={i} className="px-2 py-0.5 rounded text-xs font-semibold bg-rose-50 text-rose-900 border border-rose-200">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Transferable Skills */}
                {m.transferable_skills.length > 0 && (
                  <div className="p-2.5 rounded-lg bg-violet-50 border border-violet-200 text-xs text-violet-900">
                    <span className="font-bold block text-[11px] uppercase tracking-wide">Transferable Skills:</span>
                    {m.transferable_skills.map((t, idx) => (
                      <div key={idx} className="mt-1 text-[11px]">
                        • {t.candidate_skill} → {t.job_requirement}
                      </div>
                    ))}
                  </div>
                )}

                {/* Reviewer notes */}
                {m.reviewer_notes && (
                  <div className="p-2 rounded bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                    <strong>Reviewer Note:</strong> {m.reviewer_notes}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition-colors"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
