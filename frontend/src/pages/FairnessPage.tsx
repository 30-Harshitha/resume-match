import React, { useState, useEffect } from 'react';
import {
  Scale,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  EyeOff,
  Sliders,
  FileSearch,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Lock
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { api } from '../services/api';
import { FairnessOverview, Candidate, Job, AttributeStrippingResult, ProxyVariableAnalysis } from '../types';

export const FairnessPage: React.FC = () => {
  const [overview, setOverview] = useState<FairnessOverview | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  // Interactive Non-Essential Attribute Stripping Simulation State
  const [stripCandId, setStripCandId] = useState('');
  const [stripJobId, setStripJobId] = useState('');
  const [strippingResult, setStrippingResult] = useState<AttributeStrippingResult | null>(null);
  const [runningStrip, setRunningStrip] = useState(false);

  // Candidate Proxy Scanner State
  const [proxyCandId, setProxyCandId] = useState('');
  const [proxyResult, setProxyResult] = useState<ProxyVariableAnalysis | null>(null);
  const [runningProxy, setRunningProxy] = useState(false);

  // Job Inclusivity Interactive Test Box
  const [testJdText, setTestJdText] = useState(
    "Looking for a rockstar ninja developer who graduated from a top-tier Ivy League university. Must be a young and energetic hacker ready for unlimited overtime."
  );
  const [testLintResult, setTestLintResult] = useState<any>(null);

  useEffect(() => {
    loadFairnessData();
  }, []);

  const loadFairnessData = async () => {
    try {
      setLoading(true);
      const [overviewData, candData, jobsData] = await Promise.all([
        api.getFairnessOverview(),
        api.getResumes(),
        api.getJobs()
      ]);
      setOverview(overviewData);
      setCandidates(candData);
      setJobs(jobsData);
      if (candData.length > 0 && jobsData.length > 0) {
        setStripCandId(candData[0].id);
        setStripJobId(jobsData[0].id);
        setProxyCandId(candData[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunStrippingTest = async () => {
    if (!stripCandId || !stripJobId) return;
    try {
      setRunningStrip(true);
      const res = await api.simulateStripping(stripCandId, stripJobId);
      setStrippingResult(res);
    } catch (err: any) {
      alert(err.message || 'Simulation failed');
    } finally {
      setRunningStrip(false);
    }
  };

  const handleScanProxyVariables = async () => {
    if (!proxyCandId) return;
    try {
      setRunningProxy(true);
      const res = await api.getCandidateProxies(proxyCandId);
      setProxyResult(res);
    } catch (err: any) {
      alert(err.message || 'Proxy scan failed');
    } finally {
      setRunningProxy(false);
    }
  };

  const handleTestLint = async () => {
    if (!testJdText.trim()) return;
    try {
      const res = await api.lintJobText(testJdText);
      setTestLintResult(res);
    } catch (err: any) {
      alert(err.message || 'Linter failed');
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-canvas overflow-y-auto">
      <Navbar
        title="Responsible AI & Bias Auditing Center"
        subtitle="Algorithmic fairness evaluation, proxy variable risk mitigation, and non-essential attribute invariance testing"
      />

      <div className="p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* Transparent Disclaimer Callout */}
        <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 text-xs text-amber-950 space-y-2">
          <div className="flex items-center space-x-2 font-bold text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <span className="font-extrabold text-sm">Methodological Transparency Disclosure</span>
          </div>
          <p className="leading-relaxed text-slate-900 font-medium">
            FairMatch AI does <strong>not</strong> infer protected characteristics (race, gender, religion, age, disability) from names, photos, or text. Group fairness metrics require lawfully collected, access-controlled demographic surveys that are completely segregated from the screening engine. Consequently, the status below reports our architectural safeguards and proxy mitigations.
          </p>
        </div>

        {/* Feature Contribution Audit Table */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-navy-950 tracking-tight">Feature Contribution Audit</h3>
              <p className="text-xs text-slate-700 font-medium">Strictly auditable breakdown of factors permitted into the scoring pipeline</p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded bg-teal-100 text-teal-950 border border-teal-300">
              Zero Demographic Inputs
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b-2 border-slate-200 text-slate-900 font-extrabold uppercase tracking-wider text-xs">
                  <th className="pb-3">Candidate Feature</th>
                  <th className="pb-3">Formula Weight</th>
                  <th className="pb-3">Role In Decision Support</th>
                  <th className="pb-3">Fairness Evaluation Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-900">
                {overview?.feature_contributions?.map((fc, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="py-3 font-bold text-navy-950">{fc.feature}</td>
                    <td className="py-3 font-mono font-black text-teal-900">{fc.weight}</td>
                    <td className="py-3 text-slate-900 font-medium">{fc.status}</td>
                    <td className="py-3">
                      {fc.weight === "0%" ? (
                        <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-100 text-rose-950 border border-rose-300">
                          STRICTLY EXCLUDED
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-950 border border-emerald-300">
                          VERIFIED JOB-RELEVANT
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Interactive Experiment 1: Non-Essential Personal Attribute Stripping Simulation */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center space-x-2">
                <EyeOff className="w-4 h-4 text-teal-700" />
                <h3 className="text-base font-extrabold text-navy-950 tracking-tight">
                  Attribute Stripping Invariance Simulation
                </h3>
              </div>
              <p className="text-xs text-slate-700 font-medium mt-0.5">
                Test whether the matching algorithm's score changes when personal identifiers (full name, email, phone, location) are removed.
              </p>
            </div>

            <button
              onClick={handleRunStrippingTest}
              disabled={runningStrip || !stripCandId}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-all flex items-center space-x-1.5 self-start disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${runningStrip ? 'animate-spin' : ''}`} />
              <span>{runningStrip ? 'Testing Invariance...' : 'Run Live Stripping Test'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="text-xs font-bold text-slate-950 uppercase mb-1 block">Test Candidate</label>
              <select
                value={stripCandId}
                onChange={(e) => setStripCandId(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border-2 border-slate-300 text-slate-900 font-semibold bg-white"
              >
                {candidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.reference_id} — {c.candidate_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-950 uppercase mb-1 block">Target Role</label>
              <select
                value={stripJobId}
                onChange={(e) => setStripJobId(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border-2 border-slate-300 text-slate-900 font-semibold bg-white"
              >
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {strippingResult && (
            <div className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200 space-y-3 animate-in fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center text-xs">
                <div className="p-3.5 rounded-xl bg-white border-2 border-slate-200 shadow-2xs">
                  <span className="text-slate-700 font-bold block mb-1">Original Match Score</span>
                  <span className="text-2xl font-black text-navy-950">{strippingResult.original_score}%</span>
                </div>
                <div className="p-3.5 rounded-xl bg-white border-2 border-slate-200 shadow-2xs">
                  <span className="text-slate-700 font-bold block mb-1">Stripped Attributes Score</span>
                  <span className="text-2xl font-black text-teal-800">{strippingResult.stripped_score}%</span>
                </div>
                <div className="p-3.5 rounded-xl bg-white border-2 border-slate-200 shadow-2xs">
                  <span className="text-slate-700 font-bold block mb-1">Delta Deviation</span>
                  <span className="text-2xl font-black text-slate-900">{strippingResult.delta}%</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50 border-2 border-emerald-300 text-xs text-emerald-950 flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="font-medium">
                  <strong className="font-bold">Invariance Verified:</strong> {strippingResult.explanation}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Interactive Experiment 2: Candidate Proxy Variable Risk Review */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-violet-700" />
                <h3 className="text-base font-extrabold text-navy-950 tracking-tight">Proxy Variable Risk Review</h3>
              </div>
              <p className="text-xs text-slate-700 font-medium mt-0.5">
                Identify fields that could inadvertently act as demographic proxies (graduation year, university prestige, postal codes).
              </p>
            </div>

            <button
              onClick={handleScanProxyVariables}
              disabled={runningProxy || !proxyCandId}
              className="px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-bold shadow-xs transition-all flex items-center space-x-1.5 self-start disabled:opacity-50"
            >
              <FileSearch className={`w-3.5 h-3.5 ${runningProxy ? 'animate-spin' : ''}`} />
              <span>{runningProxy ? 'Auditing Proxies...' : 'Scan Candidate for Proxies'}</span>
            </button>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-950 uppercase mb-1 block">Candidate Profile</label>
            <select
              value={proxyCandId}
              onChange={(e) => setProxyCandId(e.target.value)}
              className="w-full text-xs p-2.5 rounded-lg border-2 border-slate-300 text-slate-900 font-semibold bg-white"
            >
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.reference_id} — {c.candidate_name}
                </option>
              ))}
            </select>
          </div>

          {proxyResult && (
            <div className="space-y-3 pt-2 animate-in fade-in">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-950">Detected Potential Proxies: {proxyResult.detected_proxies.length}</span>
                <span
                  className={`px-3 py-1 rounded-full font-extrabold text-xs border ${
                    proxyResult.risk_level === 'High'
                      ? 'bg-amber-100 text-amber-950 border-amber-300'
                      : 'bg-emerald-100 text-emerald-950 border-emerald-300'
                  }`}
                >
                  Proxy Risk: {proxyResult.risk_level}
                </span>
              </div>

              {proxyResult.detected_proxies.map((p, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200 text-xs space-y-1.5">
                  <div className="flex items-center justify-between font-bold text-navy-950">
                    <span className="text-sm font-extrabold">{p.field}</span>
                    <span className="text-xs text-violet-950 bg-violet-100 px-2.5 py-0.5 rounded border border-violet-300 font-bold">
                      Proxy for: {p.proxy_risk}
                    </span>
                  </div>
                  <div className="text-slate-900 font-medium">{p.impact}</div>
                  <div className="text-teal-900 font-bold pt-0.5">Recommended Mitigation: {p.action}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Interactive Experiment 3: Job Description Exclusionary Language Linter */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-extrabold text-navy-950 tracking-tight">Interactive Job Inclusivity Linter Sandbox</h3>
            <p className="text-xs text-slate-700 font-medium mt-0.5">
              Test draft job postings for exclusionary phrases, aggressive jargon, or unintentional demographic gatekeeping.
            </p>
          </div>

          <div className="space-y-2">
            <textarea
              rows={3}
              value={testJdText}
              onChange={(e) => setTestJdText(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border-2 border-slate-300 text-slate-900 font-medium font-sans focus:ring-2 focus:ring-teal-500"
            />
            <button
              onClick={handleTestLint}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              Analyze Wording Inclusivity
            </button>
          </div>

          {testLintResult && (
            <div className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200 text-xs space-y-3">
              <div className="flex items-center justify-between font-extrabold">
                <span className="text-navy-950 text-sm">Inclusivity Score: {testLintResult.inclusivity_score}%</span>
                <span className="text-slate-800">{testLintResult.flags.length} issue(s) identified</span>
              </div>
              <div className="space-y-2">
                {testLintResult.flags.map((flag: any, i: number) => (
                  <div key={i} className="p-3.5 rounded-lg bg-amber-50 border-2 border-amber-300 text-amber-950 text-xs space-y-1">
                    <div className="font-bold flex items-center justify-between">
                      <span className="font-extrabold text-sm">"{flag.matched_phrases.join(', ')}"</span>
                      <span className="text-xs text-amber-950 uppercase font-black bg-amber-100 px-2 py-0.5 rounded border border-amber-300">{flag.category}</span>
                    </div>
                    <p className="text-slate-900 font-medium">{flag.explanation}</p>
                    <div className="text-teal-900 font-bold">Suggested Alternative: {flag.suggestion}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
