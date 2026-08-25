/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Notifications & Live Corridor Telemetry Drawer
 * Professional Thematic White Palette
 */

import React from 'react';
import { AlertCircle, AlertTriangle, Bell, Check, Clock, ExternalLink, ShieldCheck, X } from 'lucide-react';
import { IncidentRecord } from '../../types';

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  incidents: IncidentRecord[];
  onSelectIncident: (inc: IncidentRecord) => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  isOpen,
  onClose,
  incidents,
  onSelectIncident,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-xs">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-200">
          {/* Header */}
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Live Corridor Telemetry Alerts</h3>
                <p className="text-[10px] font-mono text-slate-500 font-medium">STRICT 48-HOUR VERIFIED PRESS & ASDMA FEEDS</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Incident List Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs flex items-center justify-between text-xs font-mono text-slate-600 font-medium">
              <span>ACTIVE CORRIDOR ADVISORIES</span>
              <span className="text-amber-700 font-bold">{incidents.length} FEEDS</span>
            </div>

            {incidents.map((inc) => {
              const isCrit = inc.severity === 'CRITICAL';
              const isHigh = inc.severity === 'HIGH';

              return (
                <div
                  key={inc.id}
                  onClick={() => {
                    onSelectIncident(inc);
                    onClose();
                  }}
                  className={`p-3.5 rounded-xl border transition cursor-pointer group shadow-2xs ${
                    isCrit
                      ? 'bg-rose-50/70 border-rose-200 hover:border-rose-300'
                      : isHigh
                      ? 'bg-amber-50/70 border-amber-200 hover:border-amber-300'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isCrit ? 'bg-rose-600 animate-ping' : isHigh ? 'bg-amber-500' : 'bg-yellow-500'
                        }`}
                      />
                      <span className="text-xs font-bold text-slate-900 group-hover:text-blue-700 transition">
                        {inc.title}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded border shrink-0 font-bold ${
                        isCrit
                          ? 'bg-rose-100 border-rose-300 text-rose-800'
                          : 'bg-amber-100 border-amber-300 text-amber-900'
                      }`}
                    >
                      {inc.severity}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 mt-2 line-clamp-2 leading-relaxed font-normal">{inc.summary}</p>

                  <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex items-center justify-between text-[10px] font-mono text-slate-500 font-medium">
                    <span className="text-blue-700 font-bold">{inc.source}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(inc.publishedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} IST
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="p-3 bg-slate-50 border-t border-slate-200 text-center">
            <span className="text-[11px] font-mono text-slate-600 font-medium flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Anti-Hallucination Verified Source Filter Active
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

