import React, { useState, useEffect } from 'react';
import {
  Upload,
  FileText,
  Trash2,
  Edit3,
  Plus,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Eye,
  X,
  FileCode,
  Sparkles,
  Download
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { api } from '../services/api';
import { Candidate } from '../types';

export const ResumesPage: React.FC = () => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Paste Text Modal State
  const [pasteModalOpen, setPasteModalOpen] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [pastedName, setPastedName] = useState('');

  // Edit Skills State
  const [editingSkills, setEditingSkills] = useState(false);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [skillsList, setSkillsList] = useState<string[]>([]);
  const [correctionReason, setCorrectionReason] = useState('');

  useEffect(() => {
    loadResumes();
  }, []);

  const loadResumes = async () => {
    try {
      setLoading(true);
      const data = await api.getResumes();
      setCandidates(data);
      if (data.length > 0 && !selectedCandidate) {
        setSelectedCandidate(data[0]);
        setSkillsList(data[0].extracted_entities.technical_skills || []);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCandidate = (cand: Candidate) => {
    setSelectedCandidate(cand);
    setSkillsList(cand.extracted_entities.technical_skills || []);
    setEditingSkills(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      setUploading(true);
      setUploadError(null);
      const fileList = Array.from(files);
      const created = await api.uploadResumes(fileList);
      await loadResumes();
      if (created.length > 0) {
        setSelectedCandidate(created[0]);
      }
    } catch (err: any) {
      setUploadError(err.message || 'Failed to upload document');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handlePasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pastedText.trim()) return;

    try {
      setUploading(true);
      setUploadError(null);
      const created = await api.pasteResume({
        text: pastedText,
        candidate_name: pastedName || 'Pasted Candidate',
      });
      setPasteModalOpen(false);
      setPastedText('');
      setPastedName('');
      await loadResumes();
      setSelectedCandidate(created);
    } catch (err: any) {
      setUploadError(err.message || 'Failed to process pasted resume');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (candidateId: string) => {
    if (!window.confirm('Are you sure you want to delete this resume and its extracted NLP records?')) return;
    try {
      await api.deleteResume(candidateId);
      const updated = candidates.filter(c => c.id !== candidateId);
      setCandidates(updated);
      setSelectedCandidate(updated.length > 0 ? updated[0] : null);
    } catch (err: any) {
      alert(err.message || 'Failed to delete resume');
    }
  };

  const handleAddSkill = () => {
    if (!newSkillInput.trim()) return;
    const clean = newSkillInput.trim().toLowerCase();
    if (!skillsList.includes(clean)) {
      setSkillsList([...skillsList, clean]);
    }
    setNewSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkillsList(skillsList.filter(s => s !== skillToRemove));
  };

  const handleSaveSkills = async () => {
    if (!selectedCandidate) return;
    try {
      const updated = await api.updateCandidateEntities(selectedCandidate.id, {
        technical_skills: skillsList,
        correction_reason: correctionReason || 'Recruiter verified skill set correction',
      });
      setSelectedCandidate(updated);
      setEditingSkills(false);
      setCorrectionReason('');
      // Refresh list
      setCandidates(prev => prev.map(c => c.id === updated.id ? updated : c));
    } catch (err: any) {
      alert(err.message || 'Failed to save skill changes');
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-canvas overflow-y-auto">
      <Navbar
        title="Resume Management & NLP Entity Extraction"
        subtitle="Upload candidate resumes, verify spaCy NER entities, and maintain privacy-preserving candidate records"
      />

      <div className="p-8 space-y-6 max-w-7xl mx-auto w-full">
        {/* Upload & Actions Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div>
            <h2 className="text-base font-extrabold text-navy-950">Candidate Document Repository</h2>
            <p className="text-xs text-slate-700 font-medium mt-0.5">Supports PDF, DOCX, and TXT files (Max 5MB each). Blind reference ID assigned automatically.</p>
          </div>

          <div className="flex items-center space-x-2">
            {/* File Upload Input */}
            <label className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm transition-all flex items-center space-x-2 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Processing File...' : 'Upload Resumes'}</span>
              <input
                type="file"
                multiple
                accept=".pdf,.docx,.txt"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>

            {/* Manual Paste Button */}
            <button
              onClick={() => setPasteModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-white border-2 border-slate-300 hover:bg-slate-100 text-slate-900 text-xs font-bold shadow-xs transition-colors flex items-center space-x-1.5"
            >
              <FileCode className="w-3.5 h-3.5 text-teal-700" />
              <span>Paste Text</span>
            </button>
          </div>
        </div>

        {uploadError && (
          <div className="p-4 rounded-xl bg-rose-50 border-2 border-rose-200 text-rose-950 font-medium text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-700" />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Main Content Layout: Candidate List + Candidate Entity Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Candidate Sidebar List */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3 h-[720px] flex flex-col">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="text-xs font-extrabold text-slate-950 uppercase tracking-wider">
                Candidate Profiles ({candidates.length})
              </span>
              <span className="text-xs font-bold text-teal-800">Blind Screened</span>
            </div>

            <div className="space-y-2 overflow-y-auto flex-1 pr-1">
              {candidates.map((cand) => {
                const isSelected = selectedCandidate?.id === cand.id;
                return (
                  <div
                    key={cand.id}
                    onClick={() => handleSelectCandidate(cand)}
                    className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'border-teal-500 bg-teal-50/50 shadow-xs ring-1 ring-teal-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black font-mono px-2 py-0.5 rounded bg-navy-950 text-teal-300">
                        {cand.reference_id}
                      </span>
                      <span className="text-xs text-slate-800 uppercase font-black">
                        .{cand.file_type}
                      </span>
                    </div>

                    <div className="mt-2 text-xs font-bold text-slate-950 truncate">
                      {cand.candidate_name}
                    </div>

                    <div className="mt-1 flex items-center justify-between text-xs text-slate-700 font-medium">
                      <span>Skills: <strong className="text-slate-950 font-bold">{cand.extracted_entities?.technical_skills?.length || 0}</strong></span>
                      <span>Confidence: <strong className="text-slate-950 font-bold">{Math.round((cand.extraction_confidence || 0.85) * 100)}%</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Candidate Detailed Entity Inspector */}
          {selectedCandidate ? (
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6 h-[720px] overflow-y-auto flex flex-col justify-between">
              <div className="space-y-6">
                {/* Candidate Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-mono font-black px-2.5 py-1 rounded-md bg-navy-900 text-teal-300">
                        {selectedCandidate.reference_id}
                      </span>
                      <span className="text-xs text-slate-700 font-bold">Filename: {selectedCandidate.filename}</span>
                    </div>
                    <h3 className="text-xl font-extrabold text-navy-950 mt-1">{selectedCandidate.candidate_name}</h3>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setEditingSkills(!editingSkills)}
                      className="px-3 py-1.5 rounded-lg border-2 border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-900 flex items-center space-x-1 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-teal-700" />
                      <span>{editingSkills ? 'Cancel Edit' : 'Edit Skills'}</span>
                    </button>
                    <button
                      onClick={() => handleDelete(selectedCandidate.id)}
                      className="p-1.5 rounded-lg border-2 border-rose-300 text-rose-700 hover:bg-rose-50 transition-colors"
                      title="Delete Resume"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Extracted Entities Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Technical Skills Box */}
                  <div className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-950 uppercase tracking-wide">
                        Extracted Skills ({skillsList.length})
                      </span>
                      <span className="text-xs text-teal-900 font-bold">spaCy PhraseMatcher</span>
                    </div>

                    {editingSkills ? (
                      <div className="space-y-3">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newSkillInput}
                            onChange={(e) => setNewSkillInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                            placeholder="Add skill (e.g. redis, docker)..."
                            className="flex-1 text-xs px-2.5 py-1.5 border-2 border-slate-300 text-slate-900 font-medium rounded-lg focus:ring-1 focus:ring-teal-500"
                          />
                          <button
                            type="button"
                            onClick={handleAddSkill}
                            className="px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-bold hover:bg-teal-700"
                          >
                            Add
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1.5 bg-white border border-slate-300 rounded-lg">
                          {skillsList.map((skill) => (
                            <span
                              key={skill}
                              className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded text-xs bg-teal-100 text-teal-950 border border-teal-300 font-bold"
                            >
                              <span>{skill}</span>
                              <button onClick={() => handleRemoveSkill(skill)} className="text-teal-800 hover:text-rose-700">
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>

                        <input
                          type="text"
                          value={correctionReason}
                          onChange={(e) => setCorrectionReason(e.target.value)}
                          placeholder="Audit reason for skill correction..."
                          className="w-full text-xs px-2.5 py-1.5 border-2 border-slate-300 text-slate-900 font-medium rounded-lg"
                        />

                        <button
                          onClick={handleSaveSkills}
                          className="w-full py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors"
                        >
                          Save Recruiter Changes
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                        {skillsList.map((s, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-md text-xs font-bold bg-white text-slate-950 border border-slate-300 shadow-2xs"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Education & Credentials */}
                  <div className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200 space-y-3">
                    <span className="text-xs font-extrabold text-slate-950 uppercase tracking-wide block">
                      Education & Degree Extraction
                    </span>
                    {selectedCandidate.extracted_entities.education && selectedCandidate.extracted_entities.education.length > 0 ? (
                      <div className="space-y-2">
                        {selectedCandidate.extracted_entities.education.map((edu, idx) => (
                          <div key={idx} className="p-3 rounded-lg bg-white border border-slate-300 text-xs shadow-2xs">
                            <div className="font-extrabold text-navy-950 text-sm">{edu.degree}</div>
                            <div className="text-xs text-slate-700 font-medium mt-0.5">Found in document • Confidence: High</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-lg bg-amber-50 border-2 border-amber-300 text-amber-950 text-xs flex items-center space-x-2 font-medium">
                        <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>No traditional degree detected (Non-traditional background or needs manual review).</span>
                      </div>
                    )}

                    {/* Certifications */}
                    <div className="pt-2 border-t-2 border-slate-200">
                      <span className="text-xs font-bold text-slate-900 uppercase tracking-wide block mb-1.5">
                        Certifications
                      </span>
                      {selectedCandidate.extracted_entities.certifications && selectedCandidate.extracted_entities.certifications.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {selectedCandidate.extracted_entities.certifications.map((c, i) => (
                            <span key={i} className="px-2.5 py-0.5 rounded text-xs bg-violet-100 text-violet-950 border border-violet-300 font-bold">
                              {c}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-600 font-medium italic">None specified in document</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Uncertain or Missing Fields Warning Box */}
                {selectedCandidate.uncertain_fields && selectedCandidate.uncertain_fields.length > 0 && (
                  <div className="p-4 rounded-xl bg-amber-50 border-2 border-amber-300 space-y-1.5 text-xs text-amber-950">
                    <div className="font-bold flex items-center space-x-1.5">
                      <HelpCircle className="w-4 h-4 text-amber-700" />
                      <span className="font-extrabold text-sm">Uncertain or Missing Information Flagged by NLP</span>
                    </div>
                    <ul className="list-disc pl-5 space-y-0.5 text-slate-900 font-medium">
                      {selectedCandidate.uncertain_fields.map((field, idx) => (
                        <li key={idx}>{field}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Raw Resume Text Preview */}
                <div className="space-y-2">
                  <span className="text-xs font-extrabold text-slate-950 uppercase tracking-wide">
                    Document Text Preview (Normalized)
                  </span>
                  <div className="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs max-h-44 overflow-y-auto leading-relaxed border-2 border-slate-800 whitespace-pre-wrap selection:bg-teal-500">
                    {selectedCandidate.normalized_text}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-2 bg-white rounded-2xl border-2 border-slate-200 p-12 text-center text-slate-700 font-bold text-sm">
              Select or upload a candidate resume to inspect extracted entities.
            </div>
          )}
        </div>
      </div>

      {/* Paste Resume Text Modal */}
      {pasteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border-2 border-slate-200 overflow-hidden animate-in fade-in">
            <div className="bg-navy-950 text-white px-6 py-4 flex items-center justify-between border-b border-navy-800">
              <h3 className="font-extrabold text-base text-white">Paste Candidate Resume Text</h3>
              <button onClick={() => setPasteModalOpen(false)} className="text-slate-200 hover:text-white p-1 rounded-lg hover:bg-navy-850 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handlePasteSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-950 uppercase mb-1">
                  Candidate Name / Reference (Optional)
                </label>
                <input
                  type="text"
                  value={pastedName}
                  onChange={(e) => setPastedName(e.target.value)}
                  placeholder="e.g. Jordan Taylor"
                  className="w-full text-xs p-2.5 rounded-lg border-2 border-slate-300 text-slate-900 placeholder:text-slate-700 font-medium focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-950 uppercase mb-1">
                  Resume Content (Min 20 characters)
                </label>
                <textarea
                  rows={8}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="Paste resume work experience, skills, and education..."
                  className="w-full text-xs p-3 rounded-lg border-2 border-slate-300 text-slate-900 placeholder:text-slate-700 font-mono font-medium focus:ring-2 focus:ring-teal-500"
                  required
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t-2 border-slate-200">
                <button
                  type="button"
                  onClick={() => setPasteModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-white border-2 border-slate-300 text-xs font-bold text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors"
                >
                  {uploading ? 'Parsing...' : 'Extract Entities'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
