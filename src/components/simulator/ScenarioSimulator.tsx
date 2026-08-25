/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Screen 4: Scenario Simulator (Monte Carlo & Disruption Simulation Workbench)
 * Professional Thematic White Palette
 */

import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart2,
  CheckCircle2,
  Clock,
  Layers,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sliders,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
  Wind,
  Zap,
} from 'lucide-react';
import { apiClient } from '../../services/api';
import { ScenarioDefinition } from '../../types';

interface ScenarioSimulatorProps {
  scenarios: ScenarioDefinition[];
}

export const ScenarioSimulator: React.FC<ScenarioSimulatorProps> = ({ scenarios }) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    scenarios[0]?.id || 'SCENARIO_BRAHMAPUTRA_MONSOON_CAT4'
  );
  const [parameters, setParameters] = useState<Record<string, number>>({
    rainfall_intensity_mm: 195,
    river_discharge_m3s: 58000,
    road_closure_probability: 65,
    convoy_speed_throttle_percent: 45,
  });

  const [currentHour, setCurrentHour] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simulationResult, setSimulationResult] = useState<any>(null);

  const activeScenario =
    scenarios.find((s) => s.id === selectedScenarioId) || scenarios[0];

  useEffect(() => {
    if (activeScenario) {
      setParameters({ ...activeScenario.parameters });
      handleRunSimulation(activeScenario.id, activeScenario.parameters);
    }
  }, [selectedScenarioId]);

  // Timeline playback timer
  useEffect(() => {
    let timer: any;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentHour((prev) => {
          if (prev >= 24) {
            setIsPlaying(false);
            return 24;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying]);

  const handleRunSimulation = async (scenId?: string, params?: Record<string, number>) => {
    setIsSimulating(true);
    const sid = scenId || selectedScenarioId;
    const p = params || parameters;
    const res = await apiClient.runScenarioSimulation(sid, p);
    setSimulationResult(res);
    setIsSimulating(false);
  };

  const handleParamChange = (key: string, value: number) => {
    const nextParams = { ...parameters, [key]: value };
    setParameters(nextParams);
  };

  const handleReset = () => {
    setCurrentHour(0);
    setIsPlaying(false);
    if (activeScenario) {
      setParameters({ ...activeScenario.parameters });
      handleRunSimulation(activeScenario.id, activeScenario.parameters);
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-blue-700 font-bold">
            <SlidersHorizontal className="w-4 h-4" />
            <span>NEURA MONSOON & CRISIS SCENARIO SIMULATOR</span>
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 mt-1">
            Corridor Stress-Testing & Disruption Impact Workbench
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Model catastrophic monsoon crests, road slips, speed throttles, and logistics bottlenecks across Assam.
          </p>
        </div>

        {/* Simulation Controls Toolbar */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition shadow-xs ${
              isPlaying
                ? 'bg-amber-500 hover:bg-amber-600 text-white'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause Timeline' : 'Play Timeline'}</span>
          </button>

          <button
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs font-mono font-medium flex items-center gap-1.5 border border-slate-200 transition shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset (00:00)</span>
          </button>

          <button
            onClick={() => handleRunSimulation()}
            disabled={isSimulating}
            className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs font-mono flex items-center gap-1.5 transition shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
            <span>{isSimulating ? 'Computing Simulation...' : 'Run Monte Carlo'}</span>
          </button>
        </div>
      </div>

      {/* Scenario Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {scenarios.map((scen) => {
          const isSelected = scen.id === selectedScenarioId;

          return (
            <button
              key={scen.id}
              onClick={() => {
                setSelectedScenarioId(scen.id);
                setCurrentHour(0);
              }}
              className={`p-3.5 rounded-xl border text-left transition space-y-1.5 shadow-xs ${
                isSelected
                  ? 'bg-white border-blue-600 ring-2 ring-blue-500/20'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                    scen.severity === 'CATASTROPHIC'
                      ? 'bg-rose-50 border-rose-200 text-rose-700'
                      : scen.severity === 'SEVERE'
                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                      : 'bg-blue-50 border-blue-200 text-blue-800'
                  }`}
                >
                  {scen.severity}
                </span>
                <span className="text-[10px] font-mono text-slate-500 font-medium">
                  {scen.affectedDistricts.length} Districts
                </span>
              </div>
              <h4 className="text-xs font-bold text-slate-900">{scen.name}</h4>
              <p className="text-[11px] text-slate-600 line-clamp-2">{scen.description}</p>
            </button>
          );
        })}
      </div>

      {/* Main Simulation Panel: Parameters + Projected Outcomes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 1 Col: Dynamic Variable Parameters Sliders */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <div className="flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-blue-600" />
              <h3 className="text-xs font-mono font-bold text-slate-900 uppercase">
                Scenario Variables & Environmental Knobs
              </h3>
            </div>
            <span className="text-[10px] font-mono text-blue-700 font-bold">DYNAMIC</span>
          </div>

          {/* Rainfall Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-600 font-medium">Rainfall Intensity</span>
              <span className="text-blue-700 font-bold">{parameters.rainfall_intensity_mm || 150} mm/24h</span>
            </div>
            <input
              type="range"
              min="20"
              max="350"
              step="5"
              value={parameters.rainfall_intensity_mm || 150}
              onChange={(e) => handleParamChange('rainfall_intensity_mm', Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-500">
              <span>20mm (Light)</span>
              <span>180mm (Monsoon Deluge)</span>
              <span>350mm (Extreme)</span>
            </div>
          </div>

          {/* River Discharge Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-600 font-medium">Brahmaputra Discharge Rate</span>
              <span className="text-sky-700 font-bold">{parameters.river_discharge_m3s || 40000} m³/s</span>
            </div>
            <input
              type="range"
              min="10000"
              max="80000"
              step="1000"
              value={parameters.river_discharge_m3s || 40000}
              onChange={(e) => handleParamChange('river_discharge_m3s', Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-500">
              <span>10k (Normal)</span>
              <span>55k (Danger)</span>
              <span>80k (Historic High)</span>
            </div>
          </div>

          {/* Road Closure Probability */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-600 font-medium">Corridor Blockage Probability</span>
              <span className="text-amber-700 font-bold">{parameters.road_closure_probability || 50}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={parameters.road_closure_probability || 50}
              onChange={(e) => handleParamChange('road_closure_probability', Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          {/* Convoy Speed Throttling */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-600 font-medium">Transit Speed Throttling</span>
              <span className="text-rose-700 font-bold">{parameters.convoy_speed_throttle_percent || 40}% Speed Loss</span>
            </div>
            <input
              type="range"
              min="0"
              max="90"
              step="5"
              value={parameters.convoy_speed_throttle_percent || 40}
              onChange={(e) => handleParamChange('convoy_speed_throttle_percent', Number(e.target.value))}
              className="w-full accent-rose-600 cursor-pointer"
            />
          </div>
        </div>

        {/* Right 2 Cols: Projected Outcomes & Impact Visualization */}
        <div className="lg:col-span-2 space-y-4">
          {/* Outcome Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1">
              <span className="text-[10px] font-mono text-slate-500 font-medium block">THROUGHPUT LOSS</span>
              <span className="text-xl font-extrabold text-rose-700 font-mono">
                -{simulationResult?.outcomes?.corridorThroughputDropPercent || 58}%
              </span>
              <p className="text-[10px] text-slate-500">Freight capacity drop</p>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1">
              <span className="text-[10px] font-mono text-slate-500 font-medium block">MEAN ETA DELAY</span>
              <span className="text-xl font-extrabold text-amber-700 font-mono">
                +{simulationResult?.outcomes?.avgEtaDelayMinutes || 142} min
              </span>
              <p className="text-[10px] text-slate-500">Average transit delay</p>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1">
              <span className="text-[10px] font-mono text-slate-500 font-medium block">STRANDED FREIGHT</span>
              <span className="text-xl font-extrabold text-slate-900 font-mono">
                {simulationResult?.outcomes?.strandedCargoTons || 240} Tons
              </span>
              <p className="text-[10px] text-slate-500">Pending secondary reroute</p>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1">
              <span className="text-[10px] font-mono text-slate-500 font-medium block">RISK SCORE SPIKE</span>
              <span className="text-xl font-extrabold text-rose-700 font-mono">
                +{simulationResult?.outcomes?.riskScoreSpikePercent || 82}%
              </span>
              <p className="text-[10px] text-slate-500">Peak vulnerability factor</p>
            </div>
          </div>

          {/* Timeline Scrubber & Progression Card */}
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-blue-600" />
                <h4 className="text-xs font-mono font-bold text-slate-900 uppercase">
                  24-Hour Simulation Timeline Scrubber (Current: T+{currentHour}:00 Hours)
                </h4>
              </div>
              <span className="text-xs font-mono text-blue-700 font-bold">Hour {currentHour} of 24</span>
            </div>

            {/* Scrubber Range Bar */}
            <div className="space-y-1">
              <input
                type="range"
                min="0"
                max="24"
                value={currentHour}
                onChange={(e) => setCurrentHour(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-100 rounded-lg"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500 font-medium">
                <span>T+00h (Disruption Onset)</span>
                <span>T+06h (Initial Crest)</span>
                <span>T+12h (Peak Inundation)</span>
                <span>T+24h (Reroute Recovery)</span>
              </div>
            </div>

            {/* Event Timeline Nodes */}
            <div className="space-y-2 pt-2">
              {activeScenario.timelineEvents.map((evt, idx) => {
                const isPassed = currentHour >= evt.hour;

                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg border transition flex items-start space-x-3 text-xs ${
                      isPassed
                        ? 'bg-slate-50 border-slate-200 text-slate-900'
                        : 'bg-slate-50/40 border-slate-100 text-slate-400'
                    }`}
                  >
                    <div className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 shrink-0 mt-0.5">
                      T+{evt.hour}h
                    </div>
                    <div className="flex-1 space-y-0.5">
                      <div className="font-bold text-slate-900 flex items-center justify-between">
                        <span>{evt.title}</span>
                        <span className="text-[10px] font-mono text-slate-500">{evt.affectedHighway}</span>
                      </div>
                      <p className="text-[11px] text-slate-600">{evt.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

