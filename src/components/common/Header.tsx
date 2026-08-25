/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Unified Top Command Header Component
 */

import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronRight,
  Command,
  Radio,
  Search,
  Shield,
  Sparkles,
  User,
} from 'lucide-react';
import { OperationalStatusMode } from '../../types';

interface HeaderProps {
  currentTab: string;
  tabTitle: string;
  statusMode: OperationalStatusMode;
  onStatusModeChange: (mode: OperationalStatusMode) => void;
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
  onOpenCopilot: () => void;
  unreadAlertCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  tabTitle,
  statusMode,
  onStatusModeChange,
  onOpenSearch,
  onOpenNotifications,
  onOpenCopilot,
  unreadAlertCount,
}) => {
  const [timeStr, setTimeStr] = useState('');
  const [utcStr, setUtcStr] = useState('');
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-US', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }) + ' IST'
      );
      setUtcStr(
        now.toLocaleTimeString('en-US', {
          timeZone: 'UTC',
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
        }) + ' UTC'
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getStatusBadge = () => {
    switch (statusMode) {
      case 'CRISIS':
        return {
          bg: 'bg-rose-50 border-rose-300 text-rose-800 animate-pulse font-bold',
          dot: 'bg-rose-600',
          label: 'CRISIS ALERT ACTIVE',
        };
      case 'ELEVATED':
        return {
          bg: 'bg-amber-50 border-amber-300 text-amber-800 font-bold',
          dot: 'bg-amber-500',
          label: 'ELEVATED READINESS',
        };
      case 'DRILL':
        return {
          bg: 'bg-indigo-50 border-indigo-300 text-indigo-800 font-bold',
          dot: 'bg-indigo-600',
          label: 'SIMULATION DRILL',
        };
      default:
        return {
          bg: 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold',
          dot: 'bg-emerald-600',
          label: 'SYSTEM NOMINAL',
        };
    }
  };

  const badge = getStatusBadge();

  return (
    <header className="h-16 bg-white/95 backdrop-blur border-b border-slate-200 flex items-center justify-between px-4 lg:px-6 z-20 sticky top-0 shadow-xs">
      {/* Left: Breadcrumbs and System Indicator */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2 text-xs font-mono text-slate-500">
          <span className="text-blue-700 font-semibold flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
            NEURA // ASSAM COMMAND
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-900 font-bold">{tabTitle}</span>
        </div>

        {/* Operational Status Selector */}
        <div className="hidden md:flex items-center pl-2">
          <div className={`px-2.5 py-1 rounded-full border text-[11px] font-mono flex items-center gap-1.5 ${badge.bg}`}>
            <span className={`w-2 h-2 rounded-full ${badge.dot}`} />
            <span>{badge.label}</span>
          </div>

          <select
            value={statusMode}
            onChange={(e) => onStatusModeChange(e.target.value as OperationalStatusMode)}
            className="ml-2 bg-slate-100 text-slate-800 text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-blue-500 font-mono cursor-pointer hover:bg-slate-200/70 transition"
          >
            <option value="NORMAL">State: Nominal</option>
            <option value="ELEVATED">State: Elevated</option>
            <option value="CRISIS">State: Crisis</option>
            <option value="DRILL">State: Drill</option>
          </select>
        </div>
      </div>

      {/* Center: Global Search Quick Trigger */}
      <div className="flex-1 max-w-md mx-4 hidden lg:block">
        <button
          onClick={onOpenSearch}
          className="w-full flex items-center justify-between bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-500 px-3.5 py-1.5 rounded-lg text-xs transition group shadow-2xs"
        >
          <div className="flex items-center space-x-2">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition" />
            <span>Search Assam corridors, assets, incidents, decisions...</span>
          </div>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono bg-white text-slate-600 rounded border border-slate-200 shadow-2xs">
            <Command className="w-3 h-3" /> K
          </kbd>
        </button>
      </div>

      {/* Right: Telemetry, AI Copilot, Alerts & User Profile */}
      <div className="flex items-center space-x-3">
        {/* System Time Clocks */}
        <div className="hidden xl:flex flex-col items-end text-[11px] font-mono text-slate-500 pr-2 border-r border-slate-200">
          <span className="text-slate-900 font-bold">{timeStr}</span>
          <span className="text-slate-400 text-[10px]">{utcStr} • 28ms ping</span>
        </div>

        {/* AI Copilot Button */}
        <button
          onClick={onOpenCopilot}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition shadow-xs text-xs font-semibold"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-100" />
          <span className="hidden sm:inline">NEURA Copilot</span>
        </button>

        {/* Alerts Bell */}
        <button
          onClick={onOpenNotifications}
          className="relative p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition shadow-2xs"
          title="Corridor Alerts & Dispatch Feed"
        >
          <Bell className="w-4 h-4" />
          {unreadAlertCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center animate-pulse">
              {unreadAlertCount}
            </span>
          )}
        </button>

        {/* User / Operator Badge */}
        <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-300 flex items-center justify-center text-blue-700 font-mono text-xs font-bold shadow-2xs">
            AB
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="text-xs font-bold text-slate-900 leading-tight">Capt. A. Borah</span>
            <span className="text-[10px] font-mono text-slate-500 leading-tight">CHIEF DISPATCHER</span>
          </div>
        </div>
      </div>
    </header>
  );
};
