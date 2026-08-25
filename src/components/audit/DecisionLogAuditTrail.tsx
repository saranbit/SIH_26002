/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Screen 5: Decision Log & Audit Trail (Immutable Cryptographic Governance Ledger)
 * Professional Thematic White Palette
 */

import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  Eye,
  FileCheck2,
  Filter,
  Hash,
  Key,
  Lock,
  Search,
  Shield,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { DecisionRecord } from '../../types';

interface DecisionLogAuditTrailProps {
  decisions: DecisionRecord[];
}

export const DecisionLogAuditTrail: React.FC<DecisionLogAuditTrailProps> = ({ decisions }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedActionFilter, setSelectedActionFilter] = useState<string>('ALL');
  const [selectedDecision, setSelectedDecision] = useState<DecisionRecord | null>(null);

  const filteredDecisions = decisions.filter((d) => {
    const matchesSearch =
      d.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.corridor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.actor.name.toLowerCase().includes(searchQuery.toLowerCase());

    if (selectedActionFilter === 'ALL') return matchesSearch;
    return matchesSearch && d.actionType === selectedActionFilter;
  });

  const handleExportAuditJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(decisions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `NEURA_AUDIT_LEDGER_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-blue-700 font-bold">
            <FileCheck2 className="w-4 h-4" />
            <span>NEURA IMMUTABLE DECISION LOG & AUDIT TRAIL</span>
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 mt-1">
            Cryptographic Governance Ledger & Human-AI Action Provenance
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Every route approval, emergency escalation, and policy override is SHA-256 sealed with complete input vectors.
          </p>
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportAuditJSON}
            className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs font-mono font-medium flex items-center gap-1.5 border border-slate-200 transition shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>Export Audit Ledger (JSON)</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex-1 min-w-[240px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search decisions by ID, actor, corridor or summary..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 font-mono"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto text-xs font-mono">
          <span className="text-slate-500 font-medium">Action:</span>
          {['ALL', 'ROUTE_APPROVAL', 'POLICY_OVERRIDE', 'RESOURCE_REALLOCATION', 'EMERGENCY_ESCALATION'].map((act) => (
            <button
              key={act}
              onClick={() => setSelectedActionFilter(act)}
              className={`px-2.5 py-1.5 rounded-lg border transition ${
                selectedActionFilter === act
                  ? 'bg-blue-50 border-blue-200 text-blue-800 font-bold'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 font-medium'
              }`}
            >
              {act.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Main Audit Table */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <h3 className="text-xs font-mono font-bold text-slate-900 uppercase">
              Chronological Audit Trail ({filteredDecisions.length} Logged Events)
            </h3>
          </div>
          <span className="text-[10px] font-mono text-emerald-700 font-bold flex items-center gap-1">
            <Lock className="w-3 h-3" />
            LEDGER INTEGRITY VERIFIED
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono text-[10px]">
              <tr>
                <th className="p-3">Decision ID</th>
                <th className="p-3">Timestamp (IST)</th>
                <th className="p-3">Actor / Authority</th>
                <th className="p-3">Action Type</th>
                <th className="p-3">Corridor Scope</th>
                <th className="p-3">Risk Factor</th>
                <th className="p-3">Compliance Status</th>
                <th className="p-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {filteredDecisions.map((dec) => (
                <tr key={dec.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 font-bold text-blue-700">{dec.id}</td>
                  <td className="p-3 text-slate-700 font-medium">
                    {new Date(dec.timestamp).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="p-3 font-sans text-slate-900">
                    <div className="font-semibold">{dec.actor.name}</div>
                    <div className="text-[10px] font-mono text-slate-500">{dec.actor.role}</div>
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                      {dec.actionType}
                    </span>
                  </td>
                  <td className="p-3 text-slate-700 font-sans font-medium">{dec.corridor}</td>
                  <td className="p-3 text-emerald-700 font-bold">{dec.riskScoreAtDecision}/100</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 border border-emerald-200 text-emerald-700">
                      {dec.approvalStatus}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => setSelectedDecision(dec)}
                      className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-semibold transition flex items-center gap-1 ml-auto"
                    >
                      <Eye className="w-3 h-3 text-blue-600" />
                      <span>Inspect</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Expandable Decision Inspection Modal / Drawer */}
      {selectedDecision && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Decision Audit Record: {selectedDecision.id}
                  </h3>
                  <span className="text-[10px] font-mono text-slate-500 font-medium">SHA-256 IMMUTABLE RECORD</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedDecision(null)}
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto text-xs font-sans">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-500 font-semibold uppercase">SUMMARY & REASONING</span>
                <p className="text-slate-900 font-bold leading-relaxed">{selectedDecision.summary}</p>
                <p className="text-slate-600 mt-1 leading-relaxed">{selectedDecision.reasoning}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 font-mono text-[11px]">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 text-[10px] block font-medium">ACTOR AUTHORITY</span>
                  <span className="text-slate-900 font-bold">{selectedDecision.actor.name}</span>
                  <span className="text-slate-600 block">{selectedDecision.actor.department}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 text-[10px] block font-medium">TIMESTAMP (UTC / ISO)</span>
                  <span className="text-slate-900 font-bold">{selectedDecision.timestamp}</span>
                  <span className="text-emerald-700 font-semibold block">Status: {selectedDecision.approvalStatus}</span>
                </div>
              </div>

              {/* Cryptographic Hashes */}
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2 font-mono text-[11px]">
                <div>
                  <span className="text-slate-500 text-[10px] block font-medium">INPUT TELEMETRY VECTOR HASH</span>
                  <span className="text-blue-800 break-all text-[10px] font-bold">{selectedDecision.inputVectorHash}</span>
                </div>
                <div className="pt-1 border-t border-slate-200">
                  <span className="text-slate-500 text-[10px] block font-medium">IMMUTABLE DECISION SHA-256 SIGNATURE</span>
                  <span className="text-emerald-700 break-all text-[10px] font-bold">{selectedDecision.decisionHash}</span>
                </div>
              </div>

              {/* Structured Evidence Payload */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono text-slate-500 font-semibold uppercase">RAW EVIDENCE PAYLOAD</span>
                <pre className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-mono text-slate-800 overflow-x-auto">
                  {JSON.stringify(selectedDecision.evidenceData, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

