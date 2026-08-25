/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Enterprise Command Sidebar Navigation
 */

import React from 'react';
import {
  Activity,
  AlertOctagon,
  Boxes,
  Database,
  FileCheck2,
  GitBranch,
  Layers,
  MapPin,
  Navigation,
  Radio,
  SlidersHorizontal,
  Truck,
  Cpu,
} from 'lucide-react';
import { NavigationTab } from '../../types';

export type ScreenTabId = NavigationTab;

interface SidebarProps {
  activeTab: ScreenTabId;
  onSelectTab: (tab: ScreenTabId) => void;
  emergencyCount: number;
  activeAssetsCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  emergencyCount,
  activeAssetsCount,
}) => {
  const navItems = [
    {
      id: 'DASHBOARD' as ScreenTabId,
      label: 'Operations Dashboard',
      subtitle: 'Command Center & KPIs',
      icon: Activity,
      badge: null,
      badgeColor: '',
    },
    {
      id: 'TERRAIN' as ScreenTabId,
      label: 'Terrain & Logistics Grid',
      subtitle: 'Assam GIS & H3 Hexagons',
      icon: Layers,
      badge: `${activeAssetsCount} Live`,
      badgeColor: 'bg-blue-50 border-blue-200 text-blue-700',
    },
    {
      id: 'ROUTE' as ScreenTabId,
      label: 'Route Planner',
      subtitle: 'Deterministic Corridor Scoring',
      icon: Navigation,
      badge: 'OpenRouteService',
      badgeColor: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    },
    {
      id: 'OPTIMIZER' as ScreenTabId,
      label: 'Fleet VRP Optimizer',
      subtitle: 'PyVRP & OR-Tools Solver',
      icon: Truck,
      badge: 'PyVRP / OR',
      badgeColor: 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold',
    },
    {
      id: 'SIMULATOR' as ScreenTabId,
      label: 'Scenario Simulator',
      subtitle: 'Flood & Disruption Workbench',
      icon: SlidersHorizontal,
      badge: null,
      badgeColor: '',
    },
    {
      id: 'AUDIT' as ScreenTabId,
      label: 'Decision Log & Audit',
      subtitle: 'SHA-256 Provenance Ledger',
      icon: FileCheck2,
      badge: 'Verified',
      badgeColor: 'bg-slate-100 border-slate-300 text-slate-700',
    },
    {
      id: 'EMERGENCY' as ScreenTabId,
      label: 'Emergency Console',
      subtitle: 'Crisis Dispatch & SACHET',
      icon: AlertOctagon,
      badge: emergencyCount > 0 ? `${emergencyCount} Critical` : null,
      badgeColor: 'bg-rose-50 border-rose-300 text-rose-700 font-bold animate-pulse',
    },
    {
      id: 'PROVENANCE' as ScreenTabId,
      label: 'Data Provenance Panel',
      subtitle: 'Open Source Repos & APIs',
      icon: Database,
      badge: '10 Feeds',
      badgeColor: 'bg-purple-50 border-purple-200 text-purple-700',
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 select-none z-30 shadow-xs">
      {/* Brand / Logo Top */}
      <div>
        <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center shadow-xs">
              <Boxes className="w-5 h-5 text-white font-bold" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-extrabold tracking-wider text-slate-900 text-sm">NEURA</span>
                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700">
                  AI // V2.4
                </span>
              </div>
              <p className="text-[10px] font-mono text-slate-500 font-medium">OPERATIONS COMMAND</p>
            </div>
          </div>
        </div>

        {/* Corridor Region Tag */}
        <div className="px-4 py-2.5 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between text-[11px] font-mono text-slate-600">
          <span className="flex items-center gap-1.5 text-slate-800 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            ZONE: ASSAM & NE
          </span>
          <span className="text-slate-400">NH-27 / NH-15</span>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg transition group flex items-center justify-between border ${
                  isActive
                    ? 'bg-blue-50/80 text-blue-900 border-blue-200 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-transparent'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div
                    className={`p-1.5 rounded-md transition ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-500 group-hover:text-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                  </div>
                  <div className="truncate">
                    <div className={`text-xs truncate ${isActive ? 'font-bold text-blue-950' : 'font-semibold text-slate-800'}`}>
                      {item.label}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">{item.subtitle}</div>
                  </div>
                </div>

                {item.badge && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ml-2 shrink-0 ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer System Telemetry */}
      <div className="p-3.5 border-t border-slate-200 bg-slate-50/60">
        <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-[11px] font-mono space-y-1.5 shadow-2xs">
          <div className="flex items-center justify-between text-slate-600">
            <span>DETERMINISTIC VM</span>
            <span className="text-emerald-700 font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              LOCKED
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-600">
            <span>48H NEWS FILTER</span>
            <span className="text-blue-700 font-semibold">STRICT VERIFIED</span>
          </div>
          <div className="flex items-center justify-between text-slate-600">
            <span>CORRIDOR MESH</span>
            <span className="text-slate-900 font-semibold">20 HUBS</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
