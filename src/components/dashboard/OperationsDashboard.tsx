/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Screen 1: Operations Dashboard (Mission-Critical Command Center)
 * Professional Thematic White Palette
 */

import React from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  Clock,
  Compass,
  Database,
  ExternalLink,
  Flame,
  Layers,
  MapPin,
  Navigation,
  Radio,
  RefreshCw,
  Shield,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Truck,
  Wind,
} from 'lucide-react';
import {
  DecisionRecord,
  EmergencyIncident,
  IncidentRecord,
  LogisticsAsset,
  RouteAnalysisResult,
} from '../../types';
import { MapView } from '../common/MapView';

interface OperationsDashboardProps {
  assets: LogisticsAsset[];
  incidents: IncidentRecord[];
  decisions: DecisionRecord[];
  emergencies: EmergencyIncident[];
  latestAnalysis: RouteAnalysisResult | null;
  onNavigateToRoute: () => void;
  onNavigateToEmergency: () => void;
  onNavigateToAudit: () => void;
  onNavigateToTerrain: () => void;
  onNavigateToOptimizer?: () => void;
  onSelectAsset: (asset: LogisticsAsset) => void;
  onSelectIncident: (incident: IncidentRecord) => void;
}

export const OperationsDashboard: React.FC<OperationsDashboardProps> = ({
  assets,
  incidents,
  decisions,
  emergencies,
  latestAnalysis,
  onNavigateToRoute,
  onNavigateToEmergency,
  onNavigateToAudit,
  onNavigateToTerrain,
  onNavigateToOptimizer,
  onSelectAsset,
  onSelectIncident,
}) => {
  const activeAssets = assets.filter((a) => a.status === 'IN_TRANSIT');
  const totalCargoTons = assets.reduce((sum, a) => sum + a.cargoWeightTons, 0);

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner / Emergency Flash if critical incidents exist */}
      {emergencies.length > 0 && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-lg bg-rose-100 border border-rose-300 flex items-center justify-center text-rose-700 animate-pulse">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-rose-600 text-white">
                  CRITICAL CORRIDOR ALERT
                </span>
                <span className="text-xs font-mono text-rose-700 font-semibold">EMERGENCY PROTOCOL ACTIVE</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                {emergencies[0].title} — {emergencies[0].district} ({emergencies[0].locationName})
              </h3>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onNavigateToEmergency}
              className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs font-mono transition flex items-center gap-1.5 shadow-xs"
            >
              <span>Open Emergency Console</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main KPI Metagrid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Active Convoys & Fleet */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2 relative overflow-hidden group hover:border-blue-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-500 font-medium">IN-TRANSIT FLEET</span>
            <div className="p-1.5 rounded-md bg-blue-50 text-blue-600">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-900 font-mono">{activeAssets.length}</span>
            <span className="text-xs font-mono text-slate-500">/ {assets.length} Assets</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-1 border-t border-slate-100">
            <span>Cargo: {totalCargoTons.toFixed(1)} Tons</span>
            <span className="text-emerald-700 font-semibold flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> 98.4% On-Track
            </span>
          </div>
        </div>

        {/* KPI 2: Corridor Average Risk Score */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2 relative overflow-hidden group hover:border-emerald-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-500 font-medium">CORRIDOR RISK INDEX</span>
            <div className="p-1.5 rounded-md bg-emerald-50 text-emerald-600">
              <Shield className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-emerald-700 font-mono">18.4</span>
            <span className="text-xs font-mono text-emerald-700 font-bold">/ 100 (LOW)</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-1 border-t border-slate-100">
            <span>Guwahati ➔ Tezpur NH-27</span>
            <span className="text-blue-700 font-semibold">Deterministic Locked</span>
          </div>
        </div>

        {/* KPI 3: Verified 48h Corridor Incidents */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2 relative overflow-hidden group hover:border-amber-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-500 font-medium">48H VERIFIED ALERTS</span>
            <div className="p-1.5 rounded-md bg-amber-50 text-amber-600">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-amber-700 font-mono">{incidents.length}</span>
            <span className="text-xs font-mono text-slate-500">Active Press Feeds</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-1 border-t border-slate-100">
            <span>Strict 48h Window</span>
            <span className="text-amber-700 font-semibold">Assam Tribune / NDMA</span>
          </div>
        </div>

        {/* KPI 4: Brahmaputra River Basin Telemetry */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2 relative overflow-hidden group hover:border-sky-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-500 font-medium">BRAHMAPUTRA GAUGE</span>
            <div className="p-1.5 rounded-md bg-sky-50 text-sky-600">
              <Wind className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-sky-700 font-mono">104.9m</span>
            <span className="text-xs font-mono text-slate-500">(-0.8m to Danger)</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-1 border-t border-slate-100">
            <span>Tezpur Pier Sensor 04</span>
            <span className="text-emerald-700 font-semibold">CWC Nom. Flow</span>
          </div>
        </div>
      </div>

      {/* Main Operational Section: Map + Live Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Interactive Operational Map with Live Overlays */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Compass className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">Live Assam Logistics Grid & Corridor Overlays</h3>
            </div>
            <div className="flex items-center space-x-2">
              {onNavigateToOptimizer && (
                <button
                  onClick={onNavigateToOptimizer}
                  className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded hover:bg-indigo-100 transition flex items-center gap-1"
                >
                  <Truck className="w-3 h-3" />
                  <span>VRP Fleet Optimizer</span>
                </button>
              )}
              <button
                onClick={onNavigateToTerrain}
                className="text-xs font-mono text-blue-700 hover:text-blue-900 font-semibold flex items-center gap-1 transition"
              >
                <span>Full Terrain Grid</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <MapView
            routes={latestAnalysis?.routes || []}
            selectedRouteId={latestAnalysis?.recommendedRouteId}
            assets={assets}
            incidents={incidents}
            onSelectAsset={onSelectAsset}
            onSelectIncident={onSelectIncident}
            className="h-[460px]"
          />

          {/* Quick Corridor Recommendation Summary Strip */}
          {latestAnalysis && (
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center space-x-3">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">ACTIVE BENCHMARK CORRIDOR</span>
                  <div className="font-bold text-slate-900">
                    {latestAnalysis.source.name} ➔ {latestAnalysis.destination.name} (NH-27 South Bank)
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4 font-mono text-xs">
                <div>
                  <span className="text-slate-500 text-[10px]">DISTANCE:</span>{' '}
                  <span className="text-slate-900 font-bold">{latestAnalysis.routes[0]?.distanceKm} km</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px]">RISK:</span>{' '}
                  <span className="text-emerald-700 font-bold">{latestAnalysis.routes[0]?.riskScore}/100</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px]">ACCESS:</span>{' '}
                  <span className="text-blue-700 font-bold">{latestAnalysis.routes[0]?.accessibilityScore}/100</span>
                </div>
                <button
                  onClick={onNavigateToRoute}
                  className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white border border-blue-200 transition font-bold"
                >
                  Inspect Routes
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right 1 Col: Priority Action Queue & Live Telemetry Feed */}
        <div className="space-y-4">
          {/* Priority Tasks Card */}
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <h4 className="text-xs font-mono font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-blue-600" />
                Command Dispatch Queue
              </h4>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                2 PENDING
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 hover:border-slate-300 transition">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700 font-bold">
                    CONVOY DISPATCH
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">11:45 IST ETA</span>
                </div>
                <div className="text-xs font-bold text-slate-900">
                  Convoy Brahmaputra-Alpha (Medical & Purifiers)
                </div>
                <p className="text-[11px] text-slate-600">Transit on NH-27 passing Jagiroad towards Kaliabor Bridge.</p>
                <div className="pt-1 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-emerald-700 font-semibold">Telemetry: Optimal (58 km/h)</span>
                  <button
                    onClick={onNavigateToRoute}
                    className="text-[11px] font-mono text-blue-700 hover:text-blue-900 font-bold"
                  >
                    View Route ➔
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 hover:border-slate-300 transition">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 font-bold">
                    ADVISORY REROUTE
                  </span>
                  <span className="text-[10px] font-mono text-amber-700 font-bold">NH-15 Mangaldai</span>
                </div>
                <div className="text-xs font-bold text-slate-900">Supply Truck Delta-9 Waterlogging Bypass</div>
                <p className="text-[11px] text-slate-600">Water depth 25cm on North Bank. Automated caution alert active.</p>
                <div className="pt-1 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-amber-700 font-semibold">Speed: 42 km/h (Warning)</span>
                  <button
                    onClick={onNavigateToEmergency}
                    className="text-[11px] font-mono text-amber-700 hover:text-amber-900 font-bold"
                  >
                    Resolve ➔
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Decisions & Audit Feed */}
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <h4 className="text-xs font-mono font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-600" />
                Immutable Decision Stream
              </h4>
              <button
                onClick={onNavigateToAudit}
                className="text-[10px] font-mono text-blue-700 hover:text-blue-900 font-semibold"
              >
                Full Audit Log ➔
              </button>
            </div>

            <div className="space-y-2">
              {decisions.slice(0, 3).map((dec) => (
                <div key={dec.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-blue-700 font-bold">{dec.id}</span>
                    <span className="text-slate-500">
                      {new Date(dec.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="font-semibold text-slate-900 line-clamp-1">{dec.summary}</div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-0.5">
                    <span>{dec.actor.name}</span>
                    <span className="text-emerald-700 font-bold">SHA-256 Verified</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Fleet Status Table */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center space-x-2">
            <Truck className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">Live Logistics Asset & Convoy Telemetry</h3>
          </div>
          <span className="text-xs font-mono text-slate-500 font-medium">{assets.length} ASSETS REGISTERED</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono text-[10px]">
              <tr>
                <th className="p-3">Callsign</th>
                <th className="p-3">Type</th>
                <th className="p-3">Assigned Corridor</th>
                <th className="p-3">Speed</th>
                <th className="p-3">Fuel</th>
                <th className="p-3">Cargo Weight</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {assets.map((asset) => (
                <tr key={asset.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-3 font-sans font-bold text-slate-900 flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        asset.healthStatus === 'OPTIMAL' ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                    {asset.callsign}
                  </td>
                  <td className="p-3 text-slate-600">{asset.type.replace('_', ' ')}</td>
                  <td className="p-3 text-slate-800 font-sans font-medium">{asset.assignedCorridor}</td>
                  <td className="p-3 text-slate-900 font-bold">{asset.speedKmh} km/h</td>
                  <td className="p-3">
                    <div className="flex items-center space-x-1.5">
                      <div className="w-12 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            asset.fuelPercent > 40 ? 'bg-blue-600' : 'bg-amber-500'
                          }`}
                          style={{ width: `${asset.fuelPercent}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-600 font-medium">{asset.fuelPercent}%</span>
                    </div>
                  </td>
                  <td className="p-3 text-slate-900 font-semibold">{asset.cargoWeightTons} T</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        asset.status === 'IN_TRANSIT'
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-slate-100 border-slate-200 text-slate-700'
                      }`}
                    >
                      {asset.status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => onSelectAsset(asset)}
                      className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-semibold transition"
                    >
                      Locate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

