/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Global Search Palette (Cmd+K)
 * Professional Thematic White Palette
 */

import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  FileText,
  MapPin,
  Navigation,
  Search,
  X,
} from 'lucide-react';
import { ASSAM_LOCATIONS } from '../../data/assamGeodata';
import { INITIAL_DECISIONS, INITIAL_INCIDENTS } from '../../data/mockOperationalData';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAction: (type: string, data: any) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectAction,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  const term = searchTerm.toLowerCase().trim();

  const filteredLocations = ASSAM_LOCATIONS.filter(
    (l) => l.name.toLowerCase().includes(term) || l.district.toLowerCase().includes(term)
  ).slice(0, 4);

  const filteredIncidents = INITIAL_INCIDENTS.filter(
    (i) => i.title.toLowerCase().includes(term) || i.corridor.toLowerCase().includes(term)
  ).slice(0, 3);

  const filteredDecisions = INITIAL_DECISIONS.filter(
    (d) => d.summary.toLowerCase().includes(term) || d.corridor.toLowerCase().includes(term)
  ).slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 border-b border-slate-200 bg-slate-50">
          <Search className="w-5 h-5 text-blue-600 shrink-0" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Assam districts, hubs, corridors (e.g. Guwahati, Tezpur, NH-27)..."
            className="w-full px-3 py-4 bg-transparent text-slate-900 placeholder-slate-400 text-sm focus:outline-none font-mono"
            autoFocus
          />
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Results Sections */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {/* Quick Actions */}
          {!term && (
            <div className="space-y-1">
              <div className="text-[11px] font-mono text-slate-500 font-semibold uppercase tracking-wider px-2">
                Quick Commands & Standard Corridors
              </div>
              <button
                onClick={() => {
                  onSelectAction('NAV_CORRIDOR', { source: 'Guwahati', dest: 'Tezpur' });
                  onClose();
                }}
                className="w-full flex items-center justify-between p-2.5 rounded-lg bg-slate-50 hover:bg-blue-50/50 border border-slate-200 hover:border-blue-300 transition group text-left shadow-2xs"
              >
                <div className="flex items-center space-x-2.5">
                  <Navigation className="w-4 h-4 text-blue-600" />
                  <div>
                    <span className="text-xs font-bold text-slate-900">Guwahati ➔ Tezpur Corridor</span>
                    <p className="text-[11px] text-slate-600">South Bank Expressway (NH-27) vs North Bank (NH-15)</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition" />
              </button>
              <button
                onClick={() => {
                  onSelectAction('OPEN_EMERGENCY', null);
                  onClose();
                }}
                className="w-full flex items-center justify-between p-2.5 rounded-lg bg-slate-50 hover:bg-rose-50/50 border border-slate-200 hover:border-rose-300 transition group text-left shadow-2xs"
              >
                <div className="flex items-center space-x-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <div>
                    <span className="text-xs font-bold text-slate-900">Emergency Incident Console</span>
                    <p className="text-[11px] text-slate-600">View active escalation zones across Assam</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-rose-600 transition" />
              </button>
            </div>
          )}

          {/* Locations Results */}
          {filteredLocations.length > 0 && (
            <div className="space-y-1">
              <div className="text-[11px] font-mono text-slate-500 font-semibold uppercase tracking-wider px-2">
                Assam Strategic Hubs & Waypoints
              </div>
              {filteredLocations.map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => {
                    onSelectAction('SELECT_LOCATION', loc);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50 transition text-left"
                >
                  <div className="flex items-center space-x-2.5">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <div>
                      <span className="text-xs font-semibold text-slate-900">{loc.name}</span>
                      <span className="ml-2 text-[10px] font-mono text-slate-500 font-medium">
                        {loc.district} • Elev: {loc.elevation}m
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium border border-slate-200">
                    {loc.type}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Incidents Results */}
          {filteredIncidents.length > 0 && (
            <div className="space-y-1">
              <div className="text-[11px] font-mono text-slate-500 font-semibold uppercase tracking-wider px-2">
                48h Verified Incident Feeds
              </div>
              {filteredIncidents.map((inc) => (
                <button
                  key={inc.id}
                  onClick={() => {
                    onSelectAction('SELECT_INCIDENT', inc);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50 transition text-left"
                >
                  <div className="flex items-center space-x-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <div>
                      <span className="text-xs font-semibold text-slate-900 truncate block max-w-md">{inc.title}</span>
                      <span className="text-[10px] font-mono text-slate-500 font-medium">
                        {inc.corridor} • {inc.source}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 font-bold">
                    {inc.severity}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Decision Records Results */}
          {filteredDecisions.length > 0 && (
            <div className="space-y-1">
              <div className="text-[11px] font-mono text-slate-500 font-semibold uppercase tracking-wider px-2">
                Audit Trail & Decisions
              </div>
              {filteredDecisions.map((dec) => (
                <button
                  key={dec.id}
                  onClick={() => {
                    onSelectAction('SELECT_DECISION', dec);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50 transition text-left"
                >
                  <div className="flex items-center space-x-2.5">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <div>
                      <span className="text-xs font-semibold text-slate-900">{dec.summary}</span>
                      <span className="text-[10px] font-mono text-slate-500 block font-medium">
                        ID: {dec.id} • Actor: {dec.actor.name}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-700 font-bold">VERIFIED</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] font-mono text-slate-500">
          <span>Press ESC or click outside to dismiss</span>
          <span className="font-medium">NEURA Engine Connected</span>
        </div>
      </div>
    </div>
  );
};

