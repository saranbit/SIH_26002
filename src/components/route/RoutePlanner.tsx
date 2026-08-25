/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Screen 3: Route Planner (Deterministic Assam Logistics Corridor Workspace)
 * Professional Thematic White Palette
 */

import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  FileCheck,
  Fuel,
  Info,
  MapPin,
  Mountain,
  Navigation,
  RefreshCw,
  Share2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Truck,
  Wind,
  XCircle,
} from 'lucide-react';
import { ASSAM_LOCATIONS } from '../../data/assamGeodata';
import { IncidentRecord, LocationPoint, RouteAnalysisResult, RouteCandidate } from '../../types';
import { MapView } from '../common/MapView';
import { RouteReportModal } from '../report/RouteReportModal';

interface RoutePlannerProps {
  analysis: RouteAnalysisResult | null;
  onAnalyze: (sourceId: string, destId: string, srcCustom?: string, destCustom?: string) => Promise<void>;
  onRecordDecision: (candidate: RouteCandidate, notes: string) => Promise<void>;
  isLoading: boolean;
  incidents: IncidentRecord[];
}

export const RoutePlanner: React.FC<RoutePlannerProps> = ({
  analysis,
  onAnalyze,
  onRecordDecision,
  isLoading,
  incidents,
}) => {
  const [sourceId, setSourceId] = useState<string>('LOC_GUWAHATI');
  const [destId, setDestId] = useState<string>('LOC_TEZPUR');
  const [customSource, setCustomSource] = useState<string>('');
  const [customDest, setCustomDest] = useState<string>('');
  const [selectedRouteId, setSelectedRouteId] = useState<string>(
    analysis?.recommendedRouteId || 'ROUTE_GW_TZ_NH27'
  );
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [decisionSuccess, setDecisionSuccess] = useState(false);
  const [isSubmittingDecision, setIsSubmittingDecision] = useState(false);

  const activeRoute =
    analysis?.routes.find((r) => r.id === selectedRouteId) || analysis?.routes[0] || null;

  const handleRunAnalysis = async () => {
    await onAnalyze(sourceId, destId, customSource, customDest);
  };

  const handleApproveDispatch = async () => {
    if (!activeRoute) return;
    setIsSubmittingDecision(true);
    await onRecordDecision(
      activeRoute,
      approvalNotes || `Approved transit on ${activeRoute.name} with Deterministic Risk Score ${activeRoute.riskScore}/100.`
    );
    setIsSubmittingDecision(false);
    setDecisionSuccess(true);
    setTimeout(() => setDecisionSuccess(false), 3500);
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Page Title & Status Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-blue-700 font-bold">
            <Navigation className="w-4 h-4" />
            <span>NEURA ADVANCED ROUTE PLANNER & CORRIDOR VM</span>
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 mt-1">
            Deterministic Corridor Risk & Accessibility Optimization Workspace
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Strict Mathematical Scoring Engine (0-100). LLM Never Arbitrarily Generates Scores.
          </p>
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center space-x-2">
          {analysis && (
            <button
              onClick={() => setIsReportModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs font-mono font-semibold flex items-center gap-1.5 border border-slate-200 transition shadow-2xs"
            >
              <FileCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Official Operations Dossier</span>
            </button>
          )}

          <button
            onClick={handleRunAnalysis}
            disabled={isLoading}
            className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs font-mono flex items-center gap-1.5 transition shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Recalculating Corridor...' : 'Recalculate Corridor'}</span>
          </button>
        </div>
      </div>

      {/* Origin, Destination & Constraints Panel */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Origin Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-600 font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              ORIGIN (ASSAM HUB)
            </label>
            <select
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:border-blue-500 font-medium"
            >
              {ASSAM_LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name} ({loc.district})
                </option>
              ))}
            </select>
          </div>

          {/* Destination Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-600 font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              DESTINATION (ASSAM TERMINAL)
            </label>
            <select
              value={destId}
              onChange={(e) => setDestId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:border-blue-500 font-medium"
            >
              {ASSAM_LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name} ({loc.district})
                </option>
              ))}
            </select>
          </div>

          {/* Strategic Constraints */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-600 font-semibold">CORRIDOR CONSTRAINTS</label>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-mono text-slate-700 w-full flex items-center justify-between font-medium">
                <span>Avoid High River Crest</span>
                <Check className="w-3.5 h-3.5 text-blue-600" />
              </span>
            </div>
          </div>

          {/* Quick Benchmark Preset Buttons */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-600 font-semibold">BENCHMARK CORRIDORS</label>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  setSourceId('LOC_GUWAHATI');
                  setDestId('LOC_TEZPUR');
                }}
                className="px-2.5 py-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 hover:bg-blue-100 text-xs font-mono transition flex-1 text-center truncate font-bold"
              >
                Guwahati ➔ Tezpur
              </button>
              <button
                onClick={() => {
                  setSourceId('LOC_GUWAHATI');
                  setDestId('LOC_SILCHAR');
                }}
                className="px-2.5 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-mono transition flex-1 text-center truncate font-medium"
              >
                Guwahati ➔ Silchar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Interactive Map + Candidate Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Map & Waypoints Telemetry */}
        <div className="lg:col-span-2 space-y-4">
          <MapView
            routes={analysis?.routes || []}
            selectedRouteId={selectedRouteId}
            onSelectRoute={(id) => setSelectedRouteId(id)}
            incidents={incidents}
            className="h-[460px]"
          />

          {/* Waypoints Elevation & Weather Profile Table */}
          {activeRoute && (
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                <div className="flex items-center space-x-2">
                  <Mountain className="w-4 h-4 text-blue-600" />
                  <h3 className="text-xs font-mono font-bold text-slate-900 uppercase">
                    Waypoint Diagnostics & Weather Profile ({activeRoute.waypoints.length} Points)
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-slate-500 font-medium">
                  Total Bridge Spans: {activeRoute.bridgeCrossings}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono text-[10px]">
                    <tr>
                      <th className="p-2.5">Waypoint / Landmark</th>
                      <th className="p-2.5">Elevation</th>
                      <th className="p-2.5">Distance</th>
                      <th className="p-2.5">Road Quality</th>
                      <th className="p-2.5">Monsoon Weather</th>
                      <th className="p-2.5">Rainfall</th>
                      <th className="p-2.5">Vulnerability</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                    {activeRoute.waypoints.map((wp, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition">
                        <td className="p-2.5 font-sans font-medium text-slate-900 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                          {wp.name}
                        </td>
                        <td className="p-2.5 text-blue-700 font-bold">{wp.elevationM}m</td>
                        <td className="p-2.5 text-slate-700 font-medium">+{wp.segmentDistanceKm} km</td>
                        <td className="p-2.5 text-emerald-700 font-bold">{wp.roadQualityScore}/100</td>
                        <td className="p-2.5 text-slate-700 font-sans">{wp.weather.condition}</td>
                        <td className="p-2.5 text-sky-700 font-bold">{wp.weather.rainfallMm} mm/h</td>
                        <td className="p-2.5">
                          {wp.floodRiskLevel === 'HIGH' || wp.floodRiskLevel === 'SEVERE' ? (
                            <span className="text-amber-700 font-bold">Flood Risk</span>
                          ) : wp.landslideRiskLevel === 'MODERATE' ? (
                            <span className="text-amber-700 font-bold">Slope Risk</span>
                          ) : (
                            <span className="text-emerald-700 font-semibold">Nominal</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right 1 Col: Route Candidate Selector & Approval Panel */}
        <div className="space-y-4">
          {/* Candidate Route Cards */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono font-bold text-slate-700 uppercase tracking-wider">
              Evaluated Corridor Candidates ({analysis?.routes.length || 0})
            </h3>

            {analysis?.routes.map((route) => {
              const isSelected = selectedRouteId === route.id;
              const isRecommended = route.tag === 'RECOMMENDED';

              return (
                <div
                  key={route.id}
                  onClick={() => setSelectedRouteId(route.id)}
                  className={`p-4 rounded-xl border transition cursor-pointer space-y-3 shadow-xs ${
                    isSelected
                      ? 'bg-white border-blue-600 ring-2 ring-blue-500/20'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        {isRecommended && (
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700">
                            RECOMMENDED
                          </span>
                        )}
                        <span className="text-[10px] font-mono text-slate-500 font-medium">{route.viaHighway}</span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 mt-1 leading-snug">{route.name}</h4>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-mono font-extrabold text-slate-900">{route.distanceKm} km</span>
                      <span className="text-[10px] font-mono text-slate-500 block font-medium">
                        {Math.floor(route.durationMinutes / 60)}h {route.durationMinutes % 60}m
                      </span>
                    </div>
                  </div>

                  {/* Deterministic Score Cards */}
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <div>
                      <span className="text-[10px] text-slate-500 block font-medium">DETERMINISTIC RISK</span>
                      <span
                        className={`text-sm font-extrabold ${
                          route.riskScore < 25
                            ? 'text-emerald-700'
                            : route.riskScore < 50
                            ? 'text-amber-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {route.riskScore} / 100
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block font-medium">ACCESSIBILITY</span>
                      <span className="text-sm font-extrabold text-blue-700">
                        {route.accessibilityScore} / 100
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed font-sans">
                    {route.recommendationExplanation}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Active Route Approval & Dispatch Panel */}
          {activeRoute && (
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <h4 className="text-xs font-mono font-bold text-slate-900 uppercase">
                    Corridor Dispatch Authorization
                  </h4>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold">
                  POLICY COMPLIANT
                </span>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-mono text-slate-600 font-semibold block">
                  DISPATCH REASONING / OPERATOR LOG
                </label>
                <textarea
                  value={approvalNotes}
                  onChange={(e) => setApprovalNotes(e.target.value)}
                  placeholder={`Dispatch clearance on ${activeRoute.viaHighway}. Deterministic risk index verified.`}
                  className="w-full h-16 bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 font-mono resize-none"
                />
              </div>

              {decisionSuccess && (
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Decision logged with SHA-256 integrity hash in Audit Ledger!</span>
                </div>
              )}

              <div className="flex items-center space-x-2 pt-1">
                <button
                  onClick={handleApproveDispatch}
                  disabled={isSubmittingDecision}
                  className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs font-mono flex items-center justify-center gap-1.5 transition shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSubmittingDecision ? 'Signing...' : 'Approve & Dispatch Convoy'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dossier Report Modal */}
      <RouteReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        analysis={analysis}
      />
    </div>
  );
};

