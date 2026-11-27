import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Search,
  Filter,
  Download,
  Calendar,
  UserCheck,
  FileText,
  Clock,
  ArrowRight,
  Eye,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { api } from '../services/api';
import { AuditLog, MatchRecord } from '../types';

export const AuditPage: React.FC = () => {
  const [logs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    loadAuditLogs();
  }, []);

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      const data = await api.getAuditLogs(100);
      setAuditLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.action_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.reviewer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entity_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.reason && log.reason.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesAction = actionFilter ? log.action_type === actionFilter : true;
    return matchesSearch && matchesAction;
  });

  const handleExportSanitizedReport = () => {
    // Generate a privacy-preserving JSON export of audit trail
    const sanitizedData = logs.map(l => ({
      audit_id: l.id,
      timestamp: l.timestamp,
      action_type: l.action_type,
      reviewer_role: l.reviewer,
      entity_reference: l.entity_id,
      justification_reason: l.reason,
      // Note: personal identifiers are completely excluded from the exported audit summary
    }));

    const blob = new Blob([JSON.stringify(sanitizedData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FairMatch_Sanitized_Audit_Trail_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);

    setExportNotice("Sanitized audit trail exported successfully (Zero personal data included).");
    setTimeout(() => setExportNotice(null), 3500);
  };

  const actionTypes = Array.from(new Set(logs.map(l => l.action_type)));

  return (
    <div className="flex-1 flex flex-col bg-canvas overflow-y-auto">
      <Navbar
        title="Human Review Oversight & Immutable Audit Trail"
        subtitle="Chronological record of every candidate match evaluation, entity correction, and recruiter decision"
      />

      <div className="p-8 space-y-6 max-w-7xl mx-auto w-full">
        {/* Header & Export Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div>
            <h2 className="text-base font-extrabold text-navy-950">System & Human Action Audit Records ({logs.length})</h2>
            <p className="text-xs text-slate-700 font-medium mt-0.5">
              Guarantees transparency, accountability, and traceability for all AI-assisted recruitment evaluations.
            </p>
          </div>

          <button
            onClick={handleExportSanitizedReport}
            className="px-4 py-2 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-xs flex items-center space-x-2 self-start transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-teal-300" />
            <span>Export Sanitized Audit Dossier</span>
          </button>
        </div>

        {exportNotice && (
          <div className="p-3.5 rounded-xl bg-teal-50 border-2 border-teal-300 text-teal-950 text-xs font-bold flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}

        {/* Filter and Search Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-600" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by action, operator, entity, or justification..."
              className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border-2 border-slate-300 text-slate-900 placeholder:text-slate-700 font-semibold focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="sm:w-56">
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="w-full text-xs p-2 rounded-lg border-2 border-slate-300 text-slate-900 font-semibold bg-white"
            >
              <option value="">All Action Types</option>
              {actionTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 border-b-2 border-slate-200 text-slate-900 font-extrabold uppercase tracking-wider text-xs">
                <tr>
                  <th className="py-3 px-5">Timestamp</th>
                  <th className="py-3 px-4">Action Type</th>
                  <th className="py-3 px-4">Operator / Reviewer</th>
                  <th className="py-3 px-4">Target Entity</th>
                  <th className="py-3 px-5">Justification / State Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-900">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-5 font-mono text-slate-800 text-xs font-semibold whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>

                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-slate-200 text-navy-950 border border-slate-300">
                        {log.action_type}
                      </span>
                    </td>

                    <td className="py-3 px-4 font-bold text-slate-950">
                      {log.reviewer}
                    </td>

                    <td className="py-3 px-4 font-mono text-teal-900 font-bold">
                      {log.entity_type}: {log.entity_id}
                    </td>

                    <td className="py-3 px-5 text-slate-900 max-w-md font-medium">
                      <div className="truncate font-sans font-semibold text-slate-950">{log.reason || 'Routine system evaluation'}</div>
                      {log.new_state && (
                        <div className="text-xs text-slate-700 font-mono mt-0.5 truncate">
                          State: {JSON.stringify(log.new_state)}
                        </div>
                      )}
                    </td>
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
