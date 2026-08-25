/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Screen 2: Terrain Analysis & Logistics Grid
 * Professional Thematic White Palette
 */

import React, { useState } from 'react';
import {
  Compass,
  Database,
  Eye,
  Filter,
  Layers,
  MapPin,
  Mountain,
  Navigation,
  Radio,
  Search,
  ShieldAlert,
  Sliders,
  TrendingUp,
  Truck,
  Wind,
} from 'lucide-react';
import {
  ASSAM_DISTRICTS,
  ASSAM_LANDSLIDE_ZONES,
  ASSAM_LOCATIONS,
  ASSAM_RIVER_HAZARDS,
} from '../../data/assamGeodata';
import { IncidentRecord, LocationPoint, LogisticsAsset, RouteCandidate } from '../../types';
import { MapView } from '../common/MapView';

interface TerrainLogisticsGridProps {
  assets: LogisticsAsset[];
  incidents: IncidentRecord[];
  routes?: RouteCandidate[];
  onSelectAssetForRouting: (asset: LogisticsAsset) => void;
}

export const TerrainLogisticsGrid: React.FC<TerrainLogisticsGridProps> = ({
  assets,
  incidents,
  routes = [],
  onSelectAssetForRouting,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<LocationPoint | null>(ASSAM_LOCATIONS[0]);
  const [selectedAsset, setSelectedAsset] = useState<LogisticsAsset | null>(assets[0] || null);
  const [filterType, setFilterType] = useState<string>('ALL');

  const filteredLocations = ASSAM_LOCATIONS.filter((l) => {
    const matchesSearch =
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.district.toLowerCase().includes(searchQuery.toLowerCase());
    if (filterType === 'ALL') return matchesSearch;
    if (filterType === 'FLOOD_PRONE') return matchesSearch && l.isFloodProne;
    if (filterType === 'LANDSLIDE_PRONE') return matchesSearch && l.isLandslideProne;
    if (filterType === 'HUBS') return matchesSearch && l.type === 'HUB';
    return matchesSearch;
  });

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Header & Overview Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-blue-700 font-bold">
            <Mountain className="w-4 h-4" />
            <span>ASSAM GEOSPATIAL TERRAIN & LOGISTICS GRID</span>
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 mt-1">
            Terrain Elevation, Hydrology & Asset Deployment Matrix
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            30m SRTM Digital Elevation Model, CWC Brahmaputra Basin Hydrology & Active Fleet Telemetry.
          </p>
        </div>

        {/* Quick Filter Pill Group */}
        <div className="flex items-center space-x-2 bg-white border border-slate-200 p-1 rounded-lg text-xs font-mono shadow-2xs">
          <button
            onClick={() => setFilterType('ALL')}
            className={`px-3 py-1.5 rounded-md transition ${
              filterType === 'ALL' ? 'bg-blue-600 text-white font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Points ({ASSAM_LOCATIONS.length})
          </button>
          <button
            onClick={() => setFilterType('HUBS')}
            className={`px-3 py-1.5 rounded-md transition ${
              filterType === 'HUBS' ? 'bg-blue-600 text-white font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Strategic Hubs
          </button>
          <button
            onClick={() => setFilterType('FLOOD_PRONE')}
            className={`px-3 py-1.5 rounded-md transition ${
              filterType === 'FLOOD_PRONE' ? 'bg-blue-600 text-white font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Flood Risk Zones
          </button>
          <button
            onClick={() => setFilterType('LANDSLIDE_PRONE')}
            className={`px-3 py-1.5 rounded-md transition ${
              filterType === 'LANDSLIDE_PRONE' ? 'bg-blue-600 text-white font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Landslide Slopes
          </button>
        </div>
      </div>

      {/* Main Grid: Interactive Map + Side Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map View 2 Cols */}
        <div className="lg:col-span-2 space-y-4">
          <MapView
            routes={routes}
            assets={assets}
            selectedAssetId={selectedAsset?.id}
            onSelectAsset={(a) => setSelectedAsset(a)}
            incidents={incidents}
            className="h-[520px]"
          />

          {/* Terrain Hazard Overview Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-500">BRAHMAPUTRA REACH</span>
                <span className="text-sky-700 font-bold">104.9m Gauge</span>
              </div>
              <p className="text-[11px] text-slate-700">Tezpur Pier Sensor: 0.8m below danger mark.</p>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                <div className="w-[78%] h-full bg-sky-500" />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-500">SONAPUR ESCARPMENT</span>
                <span className="text-emerald-700 font-bold">Stable (0.24 Factor)</span>
              </div>
              <p className="text-[11px] text-slate-700">NH-27 Km 28-34: Drainage clear, no gravel drift.</p>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                <div className="w-[24%] h-full bg-emerald-500" />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-500">KOPILI RIVER BASIN</span>
                <span className="text-amber-700 font-bold">Elevated (60.1m)</span>
              </div>
              <p className="text-[11px] text-slate-700">Kampur Sector: Sandbag reinforcement active.</p>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                <div className="w-[84%] h-full bg-amber-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Side Inspector & Location Details 1 Col */}
        <div className="space-y-4">
          {/* Selected Location Details Card */}
          {selectedLocation && (
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                <div>
                  <span className="text-[10px] font-mono text-blue-700 font-bold uppercase">SELECTED LOCATION POINT</span>
                  <h3 className="text-sm font-bold text-slate-900">{selectedLocation.name}</h3>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                  {selectedLocation.type}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 rounded bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 text-[10px] block">DISTRICT</span>
                  <span className="text-slate-900 font-semibold">{selectedLocation.district}</span>
                </div>
                <div className="p-2 rounded bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 text-[10px] block">ELEVATION (DEM)</span>
                  <span className="text-blue-700 font-bold">{selectedLocation.elevation} meters</span>
                </div>
                <div className="p-2 rounded bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 text-[10px] block">COORDINATES</span>
                  <span className="text-slate-800 text-[11px] font-semibold">
                    {selectedLocation.lat.toFixed(4)}°N, {selectedLocation.lng.toFixed(4)}°E
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 text-[10px] block">RIVER PROXIMITY</span>
                  <span className="text-sky-700 font-semibold">
                    {selectedLocation.riverProximityKm ? `${selectedLocation.riverProximityKm} km` : 'N/A'}
                  </span>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-600">
                  <span>Flood Risk Vulnerability:</span>
                  <span className={selectedLocation.isFloodProne ? 'text-amber-700 font-bold' : 'text-emerald-700 font-bold'}>
                    {selectedLocation.isFloodProne ? 'HIGH (Low-Lying Basin)' : 'LOW / SECURED'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-600">
                  <span>Landslide Slope Risk:</span>
                  <span className={selectedLocation.isLandslideProne ? 'text-rose-700 font-bold' : 'text-emerald-700 font-bold'}>
                    {selectedLocation.isLandslideProne ? 'ELEVATED (Escarpment)' : 'MINIMAL'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Selected Asset Telemetry Card */}
          {selectedAsset && (
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                <div>
                  <span className="text-[10px] font-mono text-emerald-700 font-bold uppercase">ACTIVE ASSET TELEMETRY</span>
                  <h3 className="text-sm font-bold text-slate-900">{selectedAsset.callsign}</h3>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700 font-bold">
                  {selectedAsset.status}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-2 rounded bg-slate-50 border border-slate-200 text-[11px]">
                  <span className="text-slate-500 block text-[10px] font-mono font-semibold">CARGO MANIFEST</span>
                  <span className="text-slate-900 font-semibold">{selectedAsset.cargoDescription}</span>
                  <div className="text-blue-700 font-mono text-[10px] mt-0.5 font-bold">
                    Weight: {selectedAsset.cargoWeightTons} Tons • Speed: {selectedAsset.speedKmh} km/h
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                  <div className="p-2 rounded bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 text-[9px] block">OPERATOR / PILOT</span>
                    <span className="text-slate-800 font-semibold truncate block">{selectedAsset.driverOrPilot}</span>
                  </div>
                  <div className="p-2 rounded bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 text-[9px] block">ESTIMATED ETA</span>
                    <span className="text-emerald-700 font-bold">{selectedAsset.eta}</span>
                  </div>
                </div>

                <button
                  onClick={() => onSelectAssetForRouting(selectedAsset)}
                  className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs font-mono transition flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Plan Route for this Convoy</span>
                </button>
              </div>
            </div>
          )}

          {/* Location Hubs Search & Table List */}
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="text-xs font-mono font-bold text-slate-900 uppercase">Assam Corridors & Waypoints</span>
              <span className="text-[10px] font-mono text-slate-500">{filteredLocations.length} Matching</span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter locations, towns, bridges..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>

            <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
              {filteredLocations.map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => setSelectedLocation(loc)}
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition text-xs ${
                    selectedLocation?.id === loc.id
                      ? 'bg-blue-50 border border-blue-200 text-blue-900 font-semibold'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="truncate">
                    <span className="font-semibold block truncate text-slate-900">{loc.name}</span>
                    <span className="text-[10px] font-mono text-slate-500">
                      {loc.district} • {loc.elevation}m elev
                    </span>
                  </div>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold shrink-0 ml-2">
                    {loc.type}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
