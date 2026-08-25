/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Screen 6: Emergency Console (Tactical Escalation & Incident Command)
 * Professional Thematic White Palette
 */

import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  LifeBuoy,
  Megaphone,
  Navigation,
  Radio,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Siren,
  Truck,
  Users,
  Wind,
  XCircle,
} from 'lucide-react';
import { EmergencyIncident, IncidentRecord } from '../../types';

interface EmergencyConsoleProps {
  emergencies: EmergencyIncident[];
  onTriggerReroute: (incident: EmergencyIncident) => void;
  onDispatchAssistance: (incidentId: string, resourceType: string) => Promise<void>;
  statusMode: 'NORMAL' | 'ELEVATED' | 'CRISIS' | 'DRILL';
  onUpdateStatusMode: (mode: 'NORMAL' | 'ELEVATED' | 'CRISIS' | 'DRILL') => void;
}

export const EmergencyConsole: React.FC<EmergencyConsoleProps> = ({
  emergencies,
  onTriggerReroute,
  onDispatchAssistance,
  statusMode,
  onUpdateStatusMode,
}) => {
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>(
    emergencies[0]?.id || 'EMERGENCY_INCIDENT_01'
  );
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [isDispatching, setIsDispatching] = useState<boolean>(false);

  const activeEmergency =
    emergencies.find((e) => e.id === selectedIncidentId) || emergencies[0];

  const handleDispatchResource = async (resourceName: string) => {
    if (!activeEmergency) return;
    setIsDispatching(true);
    await onDispatchAssistance(activeEmergency.id, resourceName);
    setIsDispatching(false);
    setActionSuccessMsg(`Dispatched ${resourceName} to ${activeEmergency.district} Incident Command.`);
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  const handleBroadcastAdvisory = () => {
    setActionSuccessMsg(`Tactical Flash Advisory broadcast to all convoys on ${activeEmergency?.affectedCorridor}.`);
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Threat Level & Incident Command Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-rose-700 font-bold">
            <Siren className="w-4 h-4 text-rose-600 animate-pulse" />
            <span>ASSAM STATE DISASTER EMERGENCY INCIDENT COMMAND</span>
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 mt-1">
            Emergency Escalation, Asset Recall & Rapid Corridor Rerouting
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Synchronized with ASDMA, NDRF 1st Battalion Patgaon & NHIDCL Highway Incident Telemetry.
          </p>
        </div>

        {/* Global Operational Threat Level Selector */}
        <div className="flex items-center space-x-2 bg-white border border-slate-200 p-1.5 rounded-xl text-xs font-mono shadow-xs">
          <span className="text-slate-500 px-2 font-medium">DEFCON / STATE:</span>
          {(['NORMAL', 'ELEVATED', 'CRISIS', 'DRILL'] as const).map((m) => (
            <button
              key={m}
              onClick={() => onUpdateStatusMode(m)}
              className={`px-3 py-1 rounded-lg font-bold transition ${
                statusMode === m
                  ? m === 'CRISIS'
                    ? 'bg-rose-600 text-white shadow-xs animate-pulse'
                    : m === 'ELEVATED'
                    ? 'bg-amber-500 text-white'
                    : m === 'DRILL'
                    ? 'bg-purple-600 text-white'
                    : 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Success Notification Alert */}
      {actionSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-mono flex items-center justify-between shadow-xs animate-in fade-in">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">{actionSuccessMsg}</span>
          </div>
        </div>
      )}

      {/* Main Grid: Active Incidents List + Tactical Operations Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 1 Col: Active Escalations List */}
        <div className="space-y-3">
          <h3 className="text-xs font-mono font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between">
            <span>Active Escalation Zones ({emergencies.length})</span>
            <span className="text-rose-600 text-[10px] font-bold">LIVE FEEDS</span>
          </h3>

          {emergencies.map((emg) => {
            const isSelected = emg.id === selectedIncidentId;

            return (
              <div
                key={emg.id}
                onClick={() => setSelectedIncidentId(emg.id)}
                className={`p-4 rounded-xl border transition cursor-pointer space-y-2.5 shadow-xs ${
                  isSelected
                    ? 'bg-white border-rose-500 ring-2 ring-rose-500/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700">
                      {emg.severity}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 font-medium">
                    {new Date(emg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} IST
                  </span>
                </div>

                <h4 className="text-xs font-bold text-slate-900">{emg.title}</h4>
                <p className="text-[11px] text-slate-600 font-sans line-clamp-2">{emg.description}</p>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-mono">
                  <span className="text-blue-700 font-bold">{emg.district}</span>
                  <span className="text-amber-800 font-bold">{emg.affectedCorridor}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right 2 Cols: Tactical Action Console for Selected Incident */}
        {activeEmergency && (
          <div className="lg:col-span-2 space-y-4">
            {/* Top Incident Summary Card */}
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <span className="text-[10px] font-mono text-rose-700 uppercase font-bold">ACTIVE CRISIS TARGET</span>
                  <h2 className="text-base font-bold text-slate-900">{activeEmergency.title}</h2>
                </div>
                <div className="flex items-center space-x-2 font-mono text-xs">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                    {activeEmergency.locationName}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 font-bold">
                    {activeEmergency.status}
                  </span>
                </div>
              </div>

              {/* Stat Matrix */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-mono text-slate-500 font-medium block">POPULATION IMPACT</span>
                  <span className="text-sm font-bold text-slate-900 font-mono">
                    {activeEmergency.casualtyOrImpactEstimate}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-mono text-slate-500 font-medium block">CORRIDOR STATUS</span>
                  <span className="text-sm font-bold text-amber-700 font-mono">
                    {activeEmergency.affectedCorridor}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-mono text-slate-500 font-medium block">NDRF STRIKE FORCE</span>
                  <span className="text-sm font-bold text-emerald-700 font-mono">
                    {activeEmergency.assignedRescueUnits.length} Teams
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-mono text-slate-500 font-medium block">RESPONSE ETA</span>
                  <span className="text-sm font-bold text-blue-700 font-mono">35 Minutes</span>
                </div>
              </div>

              {/* Tactical Dispatch & Rapid Reroute Trigger Bar */}
              <div className="pt-2 border-t border-slate-200 space-y-3">
                <h4 className="text-xs font-mono uppercase text-slate-900 font-bold flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-blue-600" />
                  Tactical Emergency Directives
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    onClick={() => onTriggerReroute(activeEmergency)}
                    className="p-3 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-900 transition flex flex-col items-start space-y-1 group"
                  >
                    <div className="flex items-center space-x-1.5 font-bold text-xs">
                      <Navigation className="w-4 h-4 text-blue-600 group-hover:translate-x-0.5 transition" />
                      <span>Trigger Auto-Reroute</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-600 font-medium">
                      Reroute in-transit convoys to South Bank Bypass
                    </span>
                  </button>

                  <button
                    onClick={handleBroadcastAdvisory}
                    className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 transition flex flex-col items-start space-y-1"
                  >
                    <div className="flex items-center space-x-1.5 font-bold text-xs">
                      <Megaphone className="w-4 h-4 text-amber-600" />
                      <span>Broadcast Corridor Alert</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-600 font-medium">
                      Push audio/text advisory to all active drivers
                    </span>
                  </button>

                  <button
                    onClick={() => handleDispatchResource('NDRF_WATER_RESCUE')}
                    disabled={isDispatching}
                    className="p-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-900 transition flex flex-col items-start space-y-1"
                  >
                    <div className="flex items-center space-x-1.5 font-bold text-xs">
                      <LifeBuoy className="w-4 h-4 text-rose-600" />
                      <span>Deploy Inflatable Boats</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-600 font-medium">
                      Mobilize SDRF / NDRF Water Rescue unit
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Mutual Aid & Critical Resource Matrix */}
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3">
              <h4 className="text-xs font-mono uppercase text-slate-900 font-bold flex items-center justify-between">
                <span>Mutual Aid & Material Supply Allocations</span>
                <span className="text-[10px] text-slate-500 font-medium">ASDMA LOGISTICS BUFFER</span>
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { name: 'Water Purifiers (10k L)', stock: '4 Units Avail', key: 'WATER' },
                  { name: 'Medevac Heli Bravo', stock: 'Guwahati Airbase', key: 'HELI' },
                  { name: 'High-Clearance 4x4s', stock: '8 Trucks Ready', key: 'TRUCKS' },
                  { name: 'Emergency Rations', stock: '2,500 Packets', key: 'RATIONS' },
                ].map((res) => (
                  <div
                    key={res.name}
                    className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-2 flex flex-col justify-between"
                  >
                    <div>
                      <span className="font-bold text-slate-900 block">{res.name}</span>
                      <span className="text-[10px] font-mono text-emerald-700 font-semibold">{res.stock}</span>
                    </div>
                    <button
                      onClick={() => handleDispatchResource(res.name)}
                      className="w-full py-1.5 rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-[10px] font-mono font-semibold transition shadow-2xs"
                    >
                      Dispatch ➔
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
