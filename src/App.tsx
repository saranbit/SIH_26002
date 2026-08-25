/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * NEURA Operations Platform - Root Application Shell & State Engine
 */

import React, { useEffect, useState } from 'react';
import {
  DecisionLogAuditTrail,
} from './components/audit/DecisionLogAuditTrail';
import { CopilotDrawer } from './components/common/CopilotDrawer';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { Header } from './components/common/Header';
import { NotificationsDrawer } from './components/common/NotificationsDrawer';
import { Sidebar } from './components/common/Sidebar';
import { OperationsDashboard } from './components/dashboard/OperationsDashboard';
import { EmergencyConsole } from './components/emergency/EmergencyConsole';
import { FleetVrpOptimizer } from './components/optimizer/FleetVrpOptimizer';
import { DataProvenancePanel } from './components/provenance/DataProvenancePanel';
import { RoutePlanner } from './components/route/RoutePlanner';
import { ScenarioSimulator } from './components/simulator/ScenarioSimulator';
import { TerrainLogisticsGrid } from './components/terrain/TerrainLogisticsGrid';
import {
  INITIAL_DECISIONS,
  INITIAL_EMERGENCIES,
  INITIAL_INCIDENTS,
  INITIAL_LOGISTICS_ASSETS,
  INITIAL_SCENARIOS,
} from './data/mockOperationalData';
import { apiClient } from './services/api';
import {
  DecisionRecord,
  EmergencyIncident,
  IncidentRecord,
  LogisticsAsset,
  NavigationTab,
  RouteAnalysisResult,
  RouteCandidate,
  ScenarioDefinition,
} from './types';

export default function App() {
  // Global Navigation State
  const [activeTab, setActiveTab] = useState<NavigationTab>('DASHBOARD');
  const [statusMode, setStatusMode] = useState<'NORMAL' | 'ELEVATED' | 'CRISIS' | 'DRILL'>('NORMAL');

  // Modals & Drawers
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Core Data State
  const [assets, setAssets] = useState<LogisticsAsset[]>(INITIAL_LOGISTICS_ASSETS);
  const [incidents, setIncidents] = useState<IncidentRecord[]>(INITIAL_INCIDENTS);
  const [decisions, setDecisions] = useState<DecisionRecord[]>(INITIAL_DECISIONS);
  const [emergencies, setEmergencies] = useState<EmergencyIncident[]>(INITIAL_EMERGENCIES);
  const [scenarios, setScenarios] = useState<ScenarioDefinition[]>(INITIAL_SCENARIOS);
  const [latestAnalysis, setLatestAnalysis] = useState<RouteAnalysisResult | null>(null);
  const [isRouteAnalyzing, setIsRouteAnalyzing] = useState(false);

  // Initial Load from API
  useEffect(() => {
    async function loadInitialData() {
      try {
        const [dashData, scens] = await Promise.all([
          apiClient.getDashboardData(),
          apiClient.getScenarios(),
        ]);

        if (dashData) {
          setAssets(dashData.assets || INITIAL_LOGISTICS_ASSETS);
          setIncidents(dashData.incidents || INITIAL_INCIDENTS);
          setDecisions(dashData.decisions || INITIAL_DECISIONS);
          setEmergencies(dashData.emergencies || INITIAL_EMERGENCIES);
          if (dashData.systemStatus?.operationalMode) {
            setStatusMode(dashData.systemStatus.operationalMode);
          }
        }
        if (scens && scens.length > 0) {
          setScenarios(scens);
        }
      } catch (err) {
        console.warn('Using initial seeded data as daemon fallback', err);
      }

      // Run initial baseline route analysis (Guwahati -> Tezpur)
      try {
        const initialRoute = await apiClient.calculateRoute('LOC_GUWAHATI', 'LOC_TEZPUR');
        setLatestAnalysis(initialRoute);
      } catch (e) {
        console.warn('Initial route analysis fallback', e);
      }
    }

    loadInitialData();
  }, []);

  // Keyboard shortcut listener for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle Route Calculation
  const handleAnalyzeRoute = async (
    sourceId: string,
    destId: string,
    srcCustom?: string,
    destCustom?: string
  ) => {
    setIsRouteAnalyzing(true);
    try {
      const res = await apiClient.calculateRoute(sourceId, destId, srcCustom, destCustom);
      setLatestAnalysis(res);
    } catch (err) {
      console.error('Route calculation error', err);
    } finally {
      setIsRouteAnalyzing(false);
    }
  };

  // Record Decision into Audit Ledger
  const handleRecordDecision = async (candidate: RouteCandidate, notes: string) => {
    try {
      const newDecision = await apiClient.recordDecision({
        actionType: 'ROUTE_APPROVAL',
        corridor: candidate.name,
        summary: `Authorized dispatch for ${candidate.name} (${candidate.viaHighway})`,
        reasoning: notes,
        riskScoreAtDecision: candidate.riskScore,
        actor: {
          id: 'USER_OPERATOR_01',
          name: 'Col. R. Saikia',
          role: 'Logistics Command Duty Officer',
          department: 'State Emergency Operations Center',
        },
        evidenceData: {
          routeId: candidate.id,
          distanceKm: candidate.distanceKm,
          durationMinutes: candidate.durationMinutes,
          scoreBreakdown: candidate.scoreBreakdown,
        },
      });

      setDecisions((prev) => [newDecision, ...prev]);
    } catch (err) {
      console.error('Failed to log decision', err);
    }
  };

  // Emergency Dispatches
  const handleDispatchAssistance = async (incidentId: string, resourceType: string) => {
    try {
      const res = await apiClient.dispatchAssistance(incidentId, resourceType);
      if (res?.decision) {
        setDecisions((prev) => [res.decision, ...prev]);
      }
    } catch (err) {
      console.error('Failed to dispatch assistance', err);
    }
  };

  // Trigger Emergency Rapid Reroute
  const handleTriggerEmergencyReroute = async (emergency: EmergencyIncident) => {
    setActiveTab('ROUTE');
    await handleAnalyzeRoute('LOC_GUWAHATI', 'LOC_TEZPUR');
  };

  // Global Search Action Dispatcher
  const handleSearchAction = (type: string, data: any) => {
    if (type === 'NAV_CORRIDOR') {
      setActiveTab('ROUTE');
      handleAnalyzeRoute('LOC_GUWAHATI', 'LOC_TEZPUR');
    } else if (type === 'OPEN_EMERGENCY') {
      setActiveTab('EMERGENCY');
    } else if (type === 'SELECT_LOCATION') {
      setActiveTab('TERRAIN');
    } else if (type === 'SELECT_INCIDENT') {
      setActiveTab('PROVENANCE');
    } else if (type === 'SELECT_DECISION') {
      setActiveTab('AUDIT');
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 text-slate-900 font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        statusMode={statusMode}
      />

      {/* Main Command Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Header */}
        <Header
          statusMode={statusMode}
          onOpenCopilot={() => setIsCopilotOpen(true)}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
        />

        {/* Dynamic Viewport Container */}
        <main className="flex-1 overflow-y-auto bg-slate-50 pb-12">
          {activeTab === 'DASHBOARD' && (
            <OperationsDashboard
              assets={assets}
              incidents={incidents}
              decisions={decisions}
              emergencies={emergencies}
              latestAnalysis={latestAnalysis}
              onNavigateToRoute={() => setActiveTab('ROUTE')}
              onNavigateToEmergency={() => setActiveTab('EMERGENCY')}
              onNavigateToAudit={() => setActiveTab('AUDIT')}
              onNavigateToTerrain={() => setActiveTab('TERRAIN')}
              onNavigateToOptimizer={() => setActiveTab('OPTIMIZER')}
              onSelectAsset={(asset) => {
                setActiveTab('TERRAIN');
              }}
              onSelectIncident={(inc) => {
                setActiveTab('PROVENANCE');
              }}
            />
          )}

          {activeTab === 'OPTIMIZER' && (
            <FleetVrpOptimizer
              onDeployToLiveRoute={(assignedLocations) => {
                setActiveTab('ROUTE');
              }}
            />
          )}

          {activeTab === 'TERRAIN' && (
            <TerrainLogisticsGrid
              assets={assets}
              incidents={incidents}
              routes={latestAnalysis?.routes || []}
              onSelectAssetForRouting={(asset) => {
                setActiveTab('ROUTE');
              }}
            />
          )}

          {activeTab === 'ROUTE' && (
            <RoutePlanner
              analysis={latestAnalysis}
              onAnalyze={handleAnalyzeRoute}
              onRecordDecision={handleRecordDecision}
              isLoading={isRouteAnalyzing}
              incidents={incidents}
            />
          )}

          {activeTab === 'SIMULATOR' && (
            <ScenarioSimulator scenarios={scenarios} />
          )}

          {activeTab === 'AUDIT' && (
            <DecisionLogAuditTrail decisions={decisions} />
          )}

          {activeTab === 'EMERGENCY' && (
            <EmergencyConsole
              emergencies={emergencies}
              onTriggerReroute={handleTriggerEmergencyReroute}
              onDispatchAssistance={handleDispatchAssistance}
              statusMode={statusMode}
              onUpdateStatusMode={(mode) => setStatusMode(mode)}
            />
          )}

          {activeTab === 'PROVENANCE' && (
            <DataProvenancePanel incidents={incidents} />
          )}
        </main>
      </div>

      {/* Drawers & Modals */}
      <CopilotDrawer
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        onNavigateToRoute={(src, dst) => {
          setActiveTab('ROUTE');
          handleAnalyzeRoute('LOC_GUWAHATI', 'LOC_TEZPUR');
        }}
      />

      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        incidents={incidents}
        onSelectIncident={(inc) => {
          setActiveTab('PROVENANCE');
        }}
      />

      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectAction={handleSearchAction}
      />
    </div>
  );
}
