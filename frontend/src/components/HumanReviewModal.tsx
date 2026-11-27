import React, { useState } from 'react';
import { X, CheckCircle, AlertTriangle, HelpCircle, Shield, UserCheck, MessageSquare } from 'lucide-react';
import { MatchRecord } from '../types';
import { api } from '../services/api';

interface HumanReviewModalProps {
  match: MatchRecord;
  onClose: () => void;
  onSuccess: () => void;
}

export const HumanReviewModal: React.FC<HumanReviewModalProps> = ({ match, onClose, onSuccess }) => {
  const [status, setStatus] = useState<'Pending' | 'Reviewed' | 'Needs Clarification'>(match.reviewer_status);
  const [notes, setNotes] = useState(match.reviewer_notes || '');
  const [reason, setReason] = useState(match.correction_reason || '');
  const [reviewerName, setReviewerName] = useState(match.reviewed_by || 'Senior Recruiter');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await api.updateReview(match.id, {
        reviewer_status: status,
        reviewer_notes: notes,
        correction_reason: reason || `Updated status to ${status}`,
        reviewer_name: reviewerName
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to submit human review');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border-2 border-slate-200 overflow-hidden my-8 animate-in fade-in duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-navy-950 to-navy-900 text-white px-6 py-5 flex items-center justify-between border-b border-navy-800">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-300">Human Oversight Protocol</span>
              <span className="text-teal-400 font-bold">•</span>
              <span className="text-xs text-slate-100 font-semibold">{match.candidate_reference}</span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight mt-0.5 text-white">Recruiter Review & Audit Update</h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-200 hover:text-white p-1 rounded-lg hover:bg-navy-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Ethical Statement Banner */}
          <div className="p-3.5 rounded-xl bg-teal-50 border-2 border-teal-200 text-xs text-teal-950 flex items-start space-x-2.5">
            <Shield className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold text-sm text-teal-950">Human Decision Authority</strong>
              <span className="font-medium leading-relaxed">
                FairMatch AI algorithms never make final hiring or interview decisions. All updates submitted here are recorded into the immutable audit trail.
              </span>
            </div>
          </div>

          {/* Candidate match context summary */}
          <div className="p-3.5 rounded-xl bg-slate-50 border-2 border-slate-200 flex items-center justify-between text-xs">
            <div>
              <span className="text-slate-700 font-bold block">Candidate Reference:</span>
              <span className="font-black text-navy-950 text-sm">{match.candidate_reference}</span>
            </div>
            <div>
              <span className="text-slate-700 font-bold block">Alignment Score:</span>
              <span className="font-black text-teal-800 text-sm">{match.overall_score}%</span>
            </div>
            <div>
              <span className="text-slate-700 font-bold block">Target Job:</span>
              <span className="font-bold text-slate-950">{match.job_title}</span>
            </div>
          </div>

          {/* Review Status Radio Group */}
          <div>
            <label className="block text-xs font-bold text-slate-950 uppercase tracking-wide mb-2">
              Human Review Status
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setStatus('Reviewed')}
                className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center justify-center space-y-1 transition-all ${
                  status === 'Reviewed'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/30'
                    : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                }`}
              >
                <CheckCircle className="w-4 h-4 text-emerald-700" />
                <span>Reviewed</span>
              </button>

              <button
                type="button"
                onClick={() => setStatus('Needs Clarification')}
                className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center justify-center space-y-1 transition-all ${
                  status === 'Needs Clarification'
                    ? 'border-amber-600 bg-amber-50 text-amber-950 ring-2 ring-amber-500/30'
                    : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                }`}
              >
                <HelpCircle className="w-4 h-4 text-amber-700" />
                <span>Needs Clarification</span>
              </button>

              <button
                type="button"
                onClick={() => setStatus('Pending')}
                className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center justify-center space-y-1 transition-all ${
                  status === 'Pending'
                    ? 'border-slate-600 bg-slate-100 text-slate-950 ring-2 ring-slate-400/30'
                    : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                }`}
              >
                <UserCheck className="w-4 h-4 text-slate-700" />
                <span>Pending Review</span>
              </button>
            </div>
          </div>

          {/* Reviewer Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-950 uppercase tracking-wide mb-1.5">
              Reviewer Assessment Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Verified candidate's transferable experience in microservices. Strong practical project evidence in repository."
              className="w-full text-xs p-3 rounded-lg border-2 border-slate-300 text-slate-900 placeholder:text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 font-medium"
            />
          </div>

          {/* Reason for Override / Action */}
          <div>
            <label className="block text-xs font-bold text-slate-950 uppercase tracking-wide mb-1.5">
              Audit Trail Reason
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Confirmed alternative credential suitability during recruiter phone screen"
              className="w-full text-xs p-2.5 rounded-lg border-2 border-slate-300 text-slate-900 placeholder:text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 font-medium"
            />
          </div>

          {/* Reviewer Identifier */}
          <div>
            <label className="block text-xs font-bold text-slate-950 uppercase tracking-wide mb-1.5">
              Reviewer Name / Identifier
            </label>
            <input
              type="text"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              className="w-full text-xs p-2.5 rounded-lg border-2 border-slate-300 text-slate-900 placeholder:text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 font-medium"
            />
          </div>

          {/* Actions */}
          <div className="pt-3 border-t-2 border-slate-200 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-white border-2 border-slate-300 hover:bg-slate-100 text-slate-900 text-xs font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
            >
              {saving ? 'Recording in Audit...' : 'Submit Human Decision'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
