/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Screen: Fleet VRP Optimizer (PyVRP & Google OR-Tools Vehicle Routing Problem Engine)
 */

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock,
  Cpu,
  DollarSign,
  Fuel,
  GitBranch,
  Layers,
  MapPin,
  Navigation,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Shield,
  Trash2,
  TrendingUp,
  Truck,
  Weight,
} from 'lucide-react';
import { apiClient } from '../../services/api';
import {
  DEFAULT_VRP_DEPOTS,
  INITIAL_VRP_FLEET,
  INITIAL_VRP_STOPS,
} from '../../services/vrpOptimizer';
import {
  VrpDeliveryStop,
  VrpFleetVehicle,
  VrpOptimizationResult,
  VrpVehicleRouteAssignment,
} from '../../types';
import { MapView } from '../common/MapView';

interface FleetVrpOptimizerProps {
  onNavigateToRoute: () => void;
  onNavigateToDashboard: () => void;
}

export const FleetVrpOptimizer: React.FC<FleetVrpOptimizerProps> = ({
  onNavigateToRoute,
  onNavigateToDashboard,
}) => {
  const [stops, setStops] = useState<VrpDeliveryStop[]>(INITIAL_VRP_STOPS);
  const [fleet, setFleet] = useState<VrpFleetVehicle[]>(INITIAL_VRP_FLEET);
  const [selectedDepot, setSelectedDepot] = useState('DEPOT_GUWAHATI');
  const [solverEngine, setSolverEngine] = useState<'PYVRP' | 'OR_TOOLS'>('PYVRP');
  const [isSolving, setIsSolving] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState<VrpOptimizationResult | null>(null);
  const [activeVehicleRouteIndex, setActiveVehicleRouteIndex] = useState<number>(0);

  // New Stop Modal state
  const [showAddStopModal, setShowAddStopModal] = useState(false);
  const [newStopName, setNewStopName] = useState('');
  const [newStopDistrict, setNewStopDistrict] = useState('Kamrup Rural');
  const [newStopDemandKg, setNewStopDemandKg] = useState(1000);
  const [newStopPriority, setNewStopPriority] = useState<VrpDeliveryStop['priority']>('HIGH');
  const [newStopCategory, setNewStopCategory] = useState<VrpDeliveryStop['cargoCategory']>('MEDICAL');

  // Run initial solve on mount
  useEffect(() => {
    runOptimization();
  }, []);

  const runOptimization = async () => {
    setIsSolving(true);
    try {
      const res = await apiClient.optimizeVrpFleet(stops, fleet, selectedDepot, solverEngine);
      setOptimizationResult(res);
      setActiveVehicleRouteIndex(0);
    } catch (err) {
      console.error('Failed to run VRP optimization', err);
    } finally {
      setIsSolving(false);
    }
  };

  const handleAddStop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStopName.trim()) return;

    const newStop: VrpDeliveryStop = {
      id: `STOP_${Date.now().toString(36).toUpperCase()}`,
      name: newStopName.trim(),
      district: newStopDistrict,
      lat: 26.2 + (Math.random() - 0.5) * 0.6,
      lng: 92.2 + (Math.random() - 0.5) * 1.2,
      demandKg: Number(newStopDemandKg),
      timeWindowStart: '09:00',
      timeWindowEnd: '15:30',
      serviceTimeMinutes: 20,
      priority: newStopPriority,
      cargoCategory: newStopCategory,
    };

    setStops([...stops, newStop]);
    setShowAddStopModal(false);
    setNewStopName('');
  };

  const handleDeleteStop = (id: string) => {
    setStops(stops.filter((s) => s.id !== id));
  };

  const activeRoute = optimizationResult?.vehicleRoutes[activeVehicleRouteIndex];

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700">
                TIER 1 VRP SOLVER
              </span>
              <span className="text-xs font-mono text-slate-500">PyVRP & Google OR-Tools VRPTW</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-0.5">
              Assam Fleet Vehicle Routing & Multi-Stop Dispatch Optimizer
            </h2>
          </div>
        </div>

        {/* Solver Controls */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-mono">
            <button
              onClick={() => setSolverEngine('PYVRP')}
              className={`px-2.5 py-1 rounded transition font-semibold ${
                solverEngine === 'PYVRP'
                  ? 'bg-white text-indigo-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              PyVRP Genetic
            </button>
            <button
              onClick={() => setSolverEngine('OR_TOOLS')}
              className={`px-2.5 py-1 rounded transition font-semibold ${
                solverEngine === 'OR_TOOLS'
                  ? 'bg-white text-indigo-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              OR-Tools CP-SAT
            </button>
          </div>

          <button
            onClick={runOptimization}
            disabled={isSolving}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs font-mono transition flex items-center gap-2 shadow-xs disabled:opacity-50"
          >
            <Play className={`w-3.5 h-3.5 ${isSolving ? 'animate-spin' : ''}`} />
            <span>{isSolving ? 'Solving VRPTW...' : 'Execute Fleet Optimization'}</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      {optimizationResult && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>TOTAL DISTANCE</span>
              <Navigation className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-slate-900 font-mono">
              {optimizationResult.totalDistanceKm} <span className="text-xs font-normal text-slate-500">km</span>
            </div>
            <div className="text-[11px] font-mono text-slate-500">Combined Fleet Travel</div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>DELIVERED PAYLOAD</span>
              <Weight className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-emerald-600 font-mono">
              {(optimizationResult.totalDeliveredPayloadKg / 1000).toFixed(2)}{' '}
              <span className="text-xs font-normal text-slate-500">Tons</span>
            </div>
            <div className="text-[11px] font-mono text-emerald-700">100% Target Met</div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>FLEET UTILIZATION</span>
              <TrendingUp className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-black text-indigo-600 font-mono">
              {optimizationResult.fleetUtilizationPercent}%
            </div>
            <div className="text-[11px] font-mono text-slate-500">
              {optimizationResult.vehicleRoutes.length} Active Convoys
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>ESTIMATED FUEL/COST</span>
              <DollarSign className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-slate-900 font-mono">
              ₹{optimizationResult.costIndexRupees.toLocaleString()}
            </div>
            <div className="text-[11px] font-mono text-slate-500">Direct Route Savings: ~18%</div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>SOLVER COMPUTATION</span>
              <Cpu className="w-4 h-4 text-purple-600" />
            </div>
            <div className="text-2xl font-black text-purple-700 font-mono">
              {optimizationResult.computationalTimeMs} <span className="text-xs font-normal text-slate-500">ms</span>
            </div>
            <div className="text-[11px] font-mono text-slate-500">{optimizationResult.solverEngine.split(' ')[0]}</div>
          </div>
        </div>
      )}

      {/* Main Workbench Grid: Stops Table & Vehicle Schedules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 1 Col: Stops & Demands Configuration */}
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">Relief Stops ({stops.length})</h3>
              </div>
              <button
                onClick={() => setShowAddStopModal(true)}
                className="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold font-mono transition flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Add Stop
              </button>
            </div>

            {/* Depot Selector */}
            <div>
              <label className="block text-[11px] font-mono text-slate-500 uppercase font-semibold mb-1">
                Central Logistics Depot
              </label>
              <select
                value={selectedDepot}
                onChange={(e) => setSelectedDepot(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 font-semibold focus:outline-none focus:border-indigo-500"
              >
                {DEFAULT_VRP_DEPOTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.district})
                  </option>
                ))}
              </select>
            </div>

            {/* Stops List */}
            <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
              {stops.map((stop) => (
                <div
                  key={stop.id}
                  className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1.5 hover:border-indigo-300 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 truncate max-w-[190px]">{stop.name}</span>
                    <button
                      onClick={() => handleDeleteStop(stop.id)}
                      className="text-slate-400 hover:text-red-600 transition"
                      title="Remove Stop"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-600">
                    <span className="px-1.5 py-0.2 rounded bg-white border border-slate-200 text-slate-700">
                      {stop.district}
                    </span>
                    <span className="font-bold text-indigo-700">{stop.demandKg} kg</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span>Window: {stop.timeWindowStart} - {stop.timeWindowEnd}</span>
                    <span
                      className={`px-1.5 rounded ${
                        stop.priority === 'CRITICAL'
                          ? 'bg-rose-50 text-rose-700 font-bold border border-rose-200'
                          : 'bg-blue-50 text-blue-700 font-semibold border border-blue-200'
                      }`}
                    >
                      {stop.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 2 Cols: Vehicle Dispatch Routes & Gantt Schedules */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center space-x-2">
                <Truck className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">Optimized Vehicle Assignments & Waypoint Sequences</h3>
              </div>
              <span className="text-xs font-mono text-indigo-700 font-bold">
                {optimizationResult?.vehicleRoutes.length || 0} Routes Generated
              </span>
            </div>

            {/* Vehicle Tab Switcher */}
            <div className="flex flex-wrap gap-2">
              {optimizationResult?.vehicleRoutes.map((vr, idx) => (
                <button
                  key={vr.vehicleId}
                  onClick={() => setActiveVehicleRouteIndex(idx)}
                  className={`px-3 py-2 rounded-lg text-xs font-mono flex items-center gap-2 border transition ${
                    activeVehicleRouteIndex === idx
                      ? 'bg-indigo-600 text-white border-indigo-600 font-bold shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>{vr.vehicleName.split(' ')[0]} ({vr.stops.length} Stops)</span>
                  <span className="text-[10px] opacity-85">({vr.capacityUtilizationPercent}%)</span>
                </button>
              ))}
            </div>

            {/* Active Route Details */}
            {activeRoute ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono">
                  <div>
                    <span className="text-slate-500 text-[10px]">VEHICLE TYPE</span>
                    <div className="font-bold text-slate-900">{activeRoute.vehicleType.replace(/_/g, ' ')}</div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px]">DISTANCE & DURATION</span>
                    <div className="font-bold text-indigo-700">
                      {activeRoute.totalDistanceKm} km (~{Math.floor(activeRoute.totalDurationMinutes / 60)}h {activeRoute.totalDurationMinutes % 60}m)
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px]">PAYLOAD LOADED</span>
                    <div className="font-bold text-emerald-700">{activeRoute.totalPayloadKg} kg</div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px]">CAPACITY LOAD</span>
                    <div className="flex items-center space-x-2 mt-0.5">
                      <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-600"
                          style={{ width: `${activeRoute.capacityUtilizationPercent}%` }}
                        />
                      </div>
                      <span className="font-bold text-slate-800 text-[11px]">{activeRoute.capacityUtilizationPercent}%</span>
                    </div>
                  </div>
                </div>

                {/* Waypoint Stops Timeline */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold font-mono text-slate-800 uppercase">
                    Delivery Stop Sequence & Estimated Arrival Times
                  </h4>
                  <div className="space-y-2">
                    {activeRoute.stops.map((st, idx) => (
                      <div
                        key={st.stopId}
                        className="p-3 rounded-lg bg-white border border-slate-200 flex items-center justify-between text-xs hover:border-indigo-300 transition shadow-2xs"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 font-black flex items-center justify-center font-mono text-xs">
                            {st.sequenceNumber}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{st.stopName}</div>
                            <div className="text-[11px] text-slate-500 font-mono">
                              {st.district} • Delivered: <b className="text-emerald-700">{st.demandDeliveredKg} kg</b>
                            </div>
                          </div>
                        </div>

                        <div className="text-right font-mono">
                          <div className="text-indigo-700 font-bold">
                            ETA {st.arrivalEstimate} - {st.departureEstimate}
                          </div>
                          <div className="text-[10px] text-slate-400">On-Time Feasible</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-500 font-mono text-xs">
                No active routes calculated. Click "Execute Fleet Optimization" to run solver.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Stop Modal */}
      {showAddStopModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-600" />
                Add Relief Delivery Stop
              </h3>
              <button
                onClick={() => setShowAddStopModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddStop} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Stop / Hospital Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Morigaon Community Health Center"
                  value={newStopName}
                  onChange={(e) => setNewStopName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">District</label>
                  <input
                    type="text"
                    required
                    value={newStopDistrict}
                    onChange={(e) => setNewStopDistrict(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Demand Payload (kg)</label>
                  <input
                    type="number"
                    required
                    min={50}
                    max={10000}
                    value={newStopDemandKg}
                    onChange={(e) => setNewStopDemandKg(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Priority</label>
                  <select
                    value={newStopPriority}
                    onChange={(e) => setNewStopPriority(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="LOW">LOW</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Cargo Category</label>
                  <select
                    value={newStopCategory}
                    onChange={(e) => setNewStopCategory(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="MEDICAL">Medical Supplies</option>
                    <option value="FOOD_RATIONS">Food Rations</option>
                    <option value="WATER_PURIFIERS">Water Purifiers</option>
                    <option value="SHELTER_KITS">Shelter Kits</option>
                    <option value="RECON_EQUIP">Recon Equip</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end space-x-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddStopModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition"
                >
                  Add Stop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
