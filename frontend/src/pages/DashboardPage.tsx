import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Briefcase,
  GitCompare,
  TrendingUp,
  AlertTriangle,
  Scale,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Navbar } from '../components/Navbar';
import { api } from '../services/api';
import { Candidate, Job, MatchRecord, FairnessOverview, AuditLog } from '../types';

export const DashboardPage: React.FC = () => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [fairness, setFairness] = useState<FairnessOverview | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [candData, jobsData, fairnessData, logsData] = await Promise.all([
        api.getResumes(),
        api.getJobs(),
        api.getFairnessOverview(),
        api.getAuditLogs(10),
      ]);
      setCandidates(candData);
      setJobs(jobsData);
      setFairness(fairnessData);
      setAuditLogs(logsData);

      if (jobsData.length > 0) {
        const matchesData = await api.getJobMatches(jobsData[0].id);
        setMatches(matchesData);
      }
    } catch (err) {
      console.error("Dashboard data load error:", err);
    } finally {
      setLoading(false);
    }
  };

  const totalResumes = candidates.length;
  const activeJobs = jobs.length;
  const totalMatches = matches.length;

  const avgSkillCoverage = matches.length > 0
    ? Math.round(matches.reduce((acc, m) => acc + m.required_skill_score, 0) / matches.length)
    : 0;

  const flaggedForReview = matches.filter(m => m.reviewer_status === 'Needs Clarification').length;
  const reviewedCount = matches.filter(m => m.reviewer_status === 'Reviewed').length;
  const pendingCount = matches.filter(m => m.reviewer_status === 'Pending').length;

  const matchDistribution = [
    { range: '0-49% (More Info)', count: matches.filter(m => m.overall_score < 50).length, fill: '#64748B' },
    { range: '50-74% (Partial)', count: matches.filter(m => m.overall_score >= 50 && m.overall_score < 75).length, fill: '#F59E0B' },
    { range: '75-100% (Strong)', count: matches.filter(m => m.overall_score >= 75).length, fill: '#0D9488' },
  ];

  const reviewBreakdown = [
    { name: 'Reviewed', value: reviewedCount, color: '#10B981' },
    { name: 'Needs Clarification', value: flaggedForReview, color: '#F59E0B' },
    { name: 'Pending Review', value: pendingCount, color: '#475569' },
  ];

  return (
    <div className="flex-1 flex flex-col bg-canvas overflow-y-auto">
      <Navbar
        title="Recruitment Analytics Dashboard"
        subtitle="Transparent evaluation metrics computed from active candidate and job records"
      />

      <div className="p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* Synthetic Data Label Banner */}
        <div className="p-4 rounded-2xl bg-teal-50 border-2 border-teal-300 flex items-center justify-between text-xs sm:text-sm text-teal-950 font-medium">
          <div className="flex items-center space-x-2">
            <span className="font-black text-teal-900">Benchmark Mode:</span>
            <span>All metrics below reflect genuine NLP computation over synthetic benchmark records.</span>
          </div>
          <Link to="/methodology" className="font-black text-teal-800 hover:text-teal-900 underline">
            View Methodology
          </Link>
        </div>

        {/* 5 Core Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-5 rounded-2xl bg-white border-2 border-slate-200 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-700 font-bold text-xs uppercase tracking-wider">
              <span>Processed Resumes</span>
            </div>
            <div className="text-3xl font-black text-slate-900">{totalResumes}</div>
            <div className="text-xs text-slate-700 font-bold">Parsed with spaCy NER</div>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-slate-200 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-700 font-bold text-xs uppercase tracking-wider">
              <span>Active Roles</span>
            </div>
            <div className="text-3xl font-black text-slate-900">{activeJobs}</div>
            <div className="text-xs text-slate-700 font-bold">Inclusivity audited</div>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-slate-200 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-700 font-bold text-xs uppercase tracking-wider">
              <span>Matches Evaluated</span>
            </div>
            <div className="text-3xl font-black text-slate-900">{totalMatches}</div>
            <div className="text-xs text-slate-700 font-bold">5-stage NLP comparisons</div>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-slate-200 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-700 font-bold text-xs uppercase tracking-wider">
              <span>Avg Skill Coverage</span>
            </div>
            <div className="text-3xl font-black text-teal-800">{avgSkillCoverage}%</div>
            <div className="text-xs text-slate-700 font-bold">Must-have alignment</div>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-slate-200 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-700 font-bold text-xs uppercase tracking-wider">
              <span>Human Review Flags</span>
            </div>
            <div className="text-3xl font-black text-amber-700">{flaggedForReview}</div>
            <div className="text-xs text-slate-700 font-bold">Needs clarification</div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Match Distribution BarChart */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-white border-2 border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight">Candidate Match Distribution</h3>
                <p className="text-xs text-slate-700 font-bold">Alignment categorization for active role</p>
              </div>
              <Link to="/matching" className="text-xs font-black text-deepTeal-800 hover:text-turquoise-600 flex items-center space-x-1">
                <span>View Full Ranking</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={matchDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#CBD5E1" />
                  <XAxis dataKey="range" tick={{ fontSize: 12, fill: '#0F172A', fontWeight: 600 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#0F172A', fontWeight: 600 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold' }}
                    itemStyle={{ color: '#2DD4BF' }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {matchDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Human Review Oversight PieChart */}
          <div className="p-6 rounded-2xl bg-white border-2 border-slate-200 shadow-xs space-y-4">
            <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Human Review Status</h3>
              <p className="text-xs text-slate-700 font-bold">Recruiter oversight lifecycle breakdown</p>
            </div>

            <div className="h-44 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={reviewBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {reviewBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', color: '#FFF', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-200 text-xs">
              <div className="flex justify-between items-center">
                <span className="flex items-center space-x-1.5 text-slate-800 font-bold">
                  <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                  <span>Reviewed</span>
                </span>
                <span className="font-black text-slate-900">{reviewedCount}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center space-x-1.5 text-slate-800 font-bold">
                  <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                  <span>Needs Clarification</span>
                </span>
                <span className="font-black text-slate-900">{flaggedForReview}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center space-x-1.5 text-slate-800 font-bold">
                  <span className="w-3 h-3 rounded-full bg-slate-600"></span>
                  <span>Pending</span>
                </span>
                <span className="font-black text-slate-900">{pendingCount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Responsible AI & Fairness Audit Summary Box */}
        {fairness && (
          <div
            className="p-6 rounded-2xl bg-deepTeal-950 text-white shadow-xl space-y-4 border-2 border-deepTeal-800"
            style={{ backgroundColor: '#0E1F24', color: '#FFFFFF' }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-deepTeal-800 pb-4">
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-black tracking-tight text-white">Responsible AI & Fairness Summary</h3>
              </div>
              <Link
                to="/fairness"
                className="text-xs sm:text-sm font-bold text-turquoise-300 hover:text-white flex items-center space-x-1"
              >
                <span>Open Fairness Center</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-deepTeal-900 border border-deepTeal-800 space-y-1">
                <span className="text-slate-200 font-bold block">Avg Job Inclusivity Score</span>
                <div className="text-2xl font-black text-turquoise-300">{fairness.average_job_inclusivity_score} / 100</div>
                <div className="text-xs text-slate-200 font-medium">Scanned for exclusionary wording</div>
              </div>

              <div className="p-4 rounded-xl bg-deepTeal-900 border border-deepTeal-800 space-y-1">
                <span className="text-slate-200 font-bold block">Protected Attributes Weight</span>
                <div className="text-2xl font-black text-emerald-400">0.0% (Excluded)</div>
                <div className="text-xs text-slate-200 font-medium">Zero demographic inference</div>
              </div>

              <div className="p-4 rounded-xl bg-deepTeal-900 border border-deepTeal-800 space-y-1">
                <span className="text-slate-200 font-bold block">Candidates with Missing/Uncertain Data</span>
                <div className="text-2xl font-black text-amber-400">{fairness.candidates_with_uncertain_fields}</div>
                <div className="text-xs text-slate-200 font-medium">Marked for recruiter verification</div>
              </div>
            </div>

            <div className="text-xs text-slate-200 font-semibold pt-1">
              "{fairness.demographic_fairness_status}"
            </div>
          </div>
        )}

        {/* Recent Activity Stream */}
        <div className="p-6 rounded-2xl bg-white border-2 border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-slate-900 tracking-tight">Recent Human Review & System Activity</h3>
            <Link to="/audit" className="text-xs font-black text-deepTeal-800 hover:text-turquoise-600 flex items-center space-x-1">
              <span>View Full Audit Log</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b-2 border-slate-200 text-slate-900 font-black uppercase tracking-wider text-xs">
                  <th className="pb-3">Timestamp</th>
                  <th className="pb-3">Action Type</th>
                  <th className="pb-3">Operator</th>
                  <th className="pb-3">Target Entity</th>
                  <th className="pb-3">Justification Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-900 font-semibold">
                {auditLogs.slice(0, 5).map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 text-slate-800 font-mono text-xs">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="py-3 font-black text-slate-900">
                      <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-900 border border-slate-300 font-mono text-xs font-bold">
                        {log.action_type}
                      </span>
                    </td>
                    <td className="py-3 font-bold text-slate-900">{log.reviewer}</td>
                    <td className="py-3 text-teal-800 font-mono font-bold">{log.entity_id}</td>
                    <td className="py-3 text-slate-800">{log.reason || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
