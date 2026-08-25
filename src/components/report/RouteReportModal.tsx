/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Official Route Operations Dossier & Report Generator Modal
 * Professional Thematic White Palette
 */

import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCheck,
  FileText,
  Printer,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { RouteAnalysisResult } from '../../types';

interface RouteReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  analysis: RouteAnalysisResult | null;
}

export const RouteReportModal: React.FC<RouteReportModalProps> = ({
  isOpen,
  onClose,
  analysis,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !analysis) return null;

  const recRoute = analysis.routes.find((r) => r.id === analysis.recommendedRouteId) || analysis.routes[0];

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(analysis, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `NEURA_DOSSIER_${analysis.analysisId}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 my-8">
        {/* Modal Header */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-700">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                Official Corridor Operations Dossier
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white text-slate-700 border border-slate-300 font-medium">
                  {analysis.analysisId}
                </span>
              </h3>
              <p className="text-[10px] font-mono text-slate-500 font-medium">
                CLASSIFICATION: RESTRICTED // STATE LOGISTICS COMMAND
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopyLink}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-mono flex items-center gap-1.5 transition font-medium shadow-2xs"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Share'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-mono flex items-center gap-1.5 transition font-medium shadow-2xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              onClick={handleDownloadJSON}
              className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs font-mono flex items-center gap-1.5 transition shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto text-slate-800 font-sans">
          {/* Top Corridor Metadata Block */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <span className="text-[10px] font-mono text-blue-700 font-bold uppercase">TRANSIT CORRIDOR</span>
                <h2 className="text-lg font-bold text-slate-900">
                  {analysis.source.name} ➔ {analysis.destination.name}
                </h2>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-500 font-medium block">GENERATED AT (IST)</span>
                <span className="text-xs font-mono text-slate-700 font-semibold">
                  {new Date(analysis.timestamp).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
                <span className="text-[10px] font-mono text-slate-500 font-medium block">PRIMARY DISTANCE</span>
                <span className="text-base font-bold text-slate-900 font-mono">{recRoute.distanceKm} km</span>
              </div>
              <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs">
                <span className="text-[10px] font-mono text-slate-500 font-medium block">ESTIMATED TRANSIT</span>
                <span className="text-base font-bold text-slate-900 font-mono">
                  {Math.floor(recRoute.durationMinutes / 60)}h {recRoute.durationMinutes % 60}m
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] font-mono text-emerald-700 font-bold block">DETERMINISTIC RISK</span>
                <span className="text-base font-bold text-emerald-800 font-mono">{recRoute.riskScore} / 100</span>
              </div>
              <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200">
                <span className="text-[10px] font-mono text-blue-700 font-bold block">ACCESSIBILITY SCORE</span>
                <span className="text-base font-bold text-blue-800 font-mono">{recRoute.accessibilityScore} / 100</span>
              </div>
            </div>
          </div>

          {/* Mathematical Score Breakdown Section */}
          <div className="space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-600 font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              Deterministic Risk & Accessibility Factor Decomposition
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <div className="flex justify-between font-mono mb-1">
                  <span className="text-slate-600 font-medium">Terrain / Elevation</span>
                  <span className="text-amber-800 font-bold">{recRoute.scoreBreakdown.terrainPenalty} / 25 pts</span>
                </div>
                <p className="text-[11px] text-slate-500">Based on 30m DEM slope angles & landslide susceptibility</p>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <div className="flex justify-between font-mono mb-1">
                  <span className="text-slate-600 font-medium">Monsoon Weather Penalty</span>
                  <span className="text-blue-800 font-bold">{recRoute.scoreBreakdown.weatherPenalty} / 25 pts</span>
                </div>
                <p className="text-[11px] text-slate-500">Rainfall mm/hr, cloudburst probability & visibility delta</p>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <div className="flex justify-between font-mono mb-1">
                  <span className="text-slate-600 font-medium">48h Active Incidents</span>
                  <span className="text-emerald-800 font-bold">{recRoute.scoreBreakdown.incidentPenalty} / 30 pts</span>
                </div>
                <p className="text-[11px] text-slate-500">Verified Press & ASDMA incident proximity penalty</p>
              </div>
            </div>
          </div>

          {/* Route Alternatives Comparison Table */}
          <div className="space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-600 font-bold">
              Evaluated Candidate Corridors
            </h4>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono text-[10px]">
                  <tr>
                    <th className="p-3">Corridor Candidate</th>
                    <th className="p-3">Classification</th>
                    <th className="p-3">Distance</th>
                    <th className="p-3">ETA</th>
                    <th className="p-3">Risk (0-100)</th>
                    <th className="p-3">Access</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono">
                  {analysis.routes.map((r) => (
                    <tr key={r.id} className={r.id === analysis.recommendedRouteId ? 'bg-blue-50/50' : ''}>
                      <td className="p-3 font-sans font-medium text-slate-900">
                        {r.name}
                        {r.id === analysis.recommendedRouteId && (
                          <span className="ml-2 text-[9px] px-1.5 py-0.5 rounded bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold">
                            PRIMARY
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-slate-600">{r.viaHighway}</td>
                      <td className="p-3 text-slate-900">{r.distanceKm} km</td>
                      <td className="p-3 text-slate-900">
                        {Math.floor(r.durationMinutes / 60)}h {r.durationMinutes % 60}m
                      </td>
                      <td className="p-3 text-emerald-700 font-bold">{r.riskScore}</td>
                      <td className="p-3 text-blue-700 font-bold">{r.accessibilityScore}</td>
                      <td className="p-3 text-slate-700">
                        {r.activeIncidentsCount > 0 ? (
                          <span className="text-amber-800 font-bold">{r.activeIncidentsCount} Alert</span>
                        ) : (
                          <span className="text-emerald-700 font-bold">Clear</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cryptographic Integrity Footer */}
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-mono space-y-1 text-slate-600">
            <div className="flex items-center justify-between">
              <span>DETERMINISTIC SEED</span>
              <span className="text-blue-700 font-semibold">{analysis.provenance.deterministicSeed}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>ROUTING GRAPH ENGINE</span>
              <span className="text-slate-800 font-medium">{analysis.provenance.routingEngine}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

