/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Interactive High-Precision Leaflet Map View for Assam Corridors & Logistics
 * Powered by CartoDB Light, Uber H3 Hexagonal Risk Grid, and Telemetry Pulses
 */

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  ASSAM_LANDSLIDE_ZONES,
  ASSAM_LOCATIONS,
  ASSAM_RIVER_HAZARDS,
} from '../../data/assamGeodata';
import { generateAssamH3RiskHexagons } from '../../services/openSourceIntegrations';
import { H3HexCell, IncidentRecord, LocationPoint, LogisticsAsset, RouteCandidate } from '../../types';
import { Eye, Hexagon, Layers, ShieldAlert, Truck, Wind, ZoomIn, ZoomOut } from 'lucide-react';

interface MapViewProps {
  routes?: RouteCandidate[];
  selectedRouteId?: string;
  onSelectRoute?: (routeId: string) => void;
  assets?: LogisticsAsset[];
  selectedAssetId?: string;
  onSelectAsset?: (asset: LogisticsAsset) => void;
  incidents?: IncidentRecord[];
  onSelectIncident?: (incident: IncidentRecord) => void;
  sourceLocation?: LocationPoint | null;
  destLocation?: LocationPoint | null;
  className?: string;
  showLayersControl?: boolean;
}

export const MapView: React.FC<MapViewProps> = ({
  routes = [],
  selectedRouteId,
  onSelectRoute,
  assets = [],
  selectedAssetId,
  onSelectAsset,
  incidents = [],
  onSelectIncident,
  sourceLocation,
  destLocation,
  className = 'h-[500px]',
  showLayersControl = true,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  // Layer Visibility Toggles
  const [showAssetsLayer, setShowAssetsLayer] = useState(true);
  const [showIncidentsLayer, setShowIncidentsLayer] = useState(true);
  const [showHazardsLayer, setShowHazardsLayer] = useState(true);
  const [showH3HexLayer, setShowH3HexLayer] = useState(true);
  const [showWaypointsLayer, setShowWaypointsLayer] = useState(true);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Assam Center Coordinates: 26.25° N, 92.55° E
    const map = L.map(mapContainerRef.current, {
      center: [26.25, 92.55],
      zoom: 8,
      zoomControl: false,
      attributionControl: false,
    });

    // Professional Thematic Light CartoDB Positron tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    layerGroupRef.current = layerGroup;
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Layers & Overlays whenever data changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    // 1. Draw Uber H3 Hexagonal Spatial Risk Grid
    if (showH3HexLayer) {
      const h3Cells = generateAssamH3RiskHexagons();
      h3Cells.forEach((hex) => {
        let hexColor = '#10b981'; // green / low
        let fillColor = '#34d399';
        if (hex.riskScore > 60) {
          hexColor = '#ef4444'; // red / high
          fillColor = '#f87171';
        } else if (hex.riskScore > 35) {
          hexColor = '#f59e0b'; // amber / moderate
          fillColor = '#fbbf24';
        }

        const polygon = L.polygon(hex.boundaryCoordinates, {
          color: hexColor,
          weight: 1.2,
          opacity: 0.7,
          fillColor: fillColor,
          fillOpacity: 0.12,
          dashArray: '3, 3',
        });

        polygon.bindTooltip(`
          <div class="p-1 text-xs">
            <div class="font-bold text-slate-900 flex items-center gap-1">
              <span>H3 Hex: ${hex.h3Index.substring(0, 8)}...</span>
              <span class="text-[10px] font-mono px-1 rounded bg-slate-100">${hex.district}</span>
            </div>
            <div class="text-[11px] font-mono text-slate-600 mt-1">
              Risk: <b class="${hex.riskScore > 50 ? 'text-red-600' : 'text-emerald-600'}">${hex.riskScore}/100</b> | Access: ${hex.accessibilityIndex}/100
            </div>
            <div class="text-[10px] text-slate-500">Flood: ${hex.floodRiskLevel} | Landslide: ${hex.landslideIndex}/100</div>
          </div>
        `);
        layerGroup.addLayer(polygon);
      });
    }

    // 2. Draw River & Landslide Hazard Zones
    if (showHazardsLayer) {
      // River flood reach circles
      ASSAM_RIVER_HAZARDS.forEach((hazard) => {
        const circle = L.circle([hazard.lat, hazard.lng], {
          color: '#0284c7',
          fillColor: '#38bdf8',
          fillOpacity: 0.2,
          radius: 12000,
          weight: 1.5,
          dashArray: '4, 4',
        });
        circle.bindTooltip(`<b>Flood Zone:</b> ${hazard.name}<br/>Danger Gauge: ${hazard.dangerLevelM}m | Current: ${hazard.currentGaugeM}m`, {
          className: 'bg-white text-slate-900 text-xs border border-sky-300 p-2 rounded shadow-sm',
        });
        layerGroup.addLayer(circle);
      });

      // Landslide zones
      ASSAM_LANDSLIDE_ZONES.forEach((zone) => {
        const circle = L.circle([zone.lat, zone.lng], {
          color: '#d97706',
          fillColor: '#f59e0b',
          fillOpacity: 0.2,
          radius: 8000,
          weight: 1.5,
        });
        circle.bindTooltip(`<b>Landslide Sector:</b> ${zone.name}<br/>Slope Elevation Delta: ${zone.elevationChangeM}m`, {
          className: 'bg-white text-slate-900 text-xs border border-amber-300 p-2 rounded shadow-sm',
        });
        layerGroup.addLayer(circle);
      });
    }

    // 3. Draw Routes & Polylines
    if (routes.length > 0) {
      routes.forEach((r) => {
        const isSelected = selectedRouteId === r.id;
        const isRecommended = r.tag === 'RECOMMENDED';

        const polyColor = isSelected
          ? '#2563eb' // Royal Blue
          : isRecommended
          ? '#059669' // Emerald
          : '#64748b'; // Slate

        const polyline = L.polyline(r.geometryCoordinates, {
          color: polyColor,
          weight: isSelected ? 5.5 : 3.5,
          opacity: isSelected ? 0.95 : 0.65,
          dashArray: isSelected ? undefined : '6, 8',
          lineCap: 'round',
        });

        polyline.on('click', () => {
          if (onSelectRoute) onSelectRoute(r.id);
        });

        polyline.bindTooltip(
          `<b>${r.name}</b><br/>${r.distanceKm} km • ETA: ${Math.floor(r.durationMinutes / 60)}h ${r.durationMinutes % 60}m<br/><b>Risk: ${r.riskScore}/100</b> | Access: ${r.accessibilityScore}/100`,
          { sticky: true }
        );

        layerGroup.addLayer(polyline);

        // Draw Waypoints on Selected Route
        if (isSelected && showWaypointsLayer && r.waypoints) {
          r.waypoints.forEach((wp, idx) => {
            const isStart = idx === 0;
            const isEnd = idx === r.waypoints.length - 1;

            const iconHtml = isStart
              ? `<div class="w-6 h-6 rounded-full bg-blue-600 border-2 border-white flex items-center justify-center text-white font-bold text-[10px] shadow-md">A</div>`
              : isEnd
              ? `<div class="w-6 h-6 rounded-full bg-emerald-600 border-2 border-white flex items-center justify-center text-white font-bold text-[10px] shadow-md">B</div>`
              : `<div class="w-3.5 h-3.5 rounded-full bg-white border-2 border-blue-600 shadow-xs"></div>`;

            const customIcon = L.divIcon({
              className: 'custom-wp-icon',
              html: iconHtml,
              iconSize: [24, 24],
              iconAnchor: [12, 12],
            });

            const marker = L.marker([wp.lat, wp.lng], { icon: customIcon });
            marker.bindPopup(`
              <div class="p-1 space-y-1">
                <div class="font-bold text-slate-900 text-xs">${wp.name}</div>
                <div class="text-[11px] text-slate-600 font-mono">Elevation: ${wp.elevationM}m | Road Quality: ${wp.roadQualityScore}/100</div>
                <div class="text-[11px] text-blue-700">Weather: ${wp.weather.condition} (${wp.weather.tempC}°C, Rain: ${wp.weather.rainfallMm}mm)</div>
              </div>
            `);
            layerGroup.addLayer(marker);
          });
        }
      });
    }

    // 4. Draw Active Logistics Fleet Assets (Deck.gl inspired telemetry dots & icons)
    if (showAssetsLayer && assets.length > 0) {
      assets.forEach((asset) => {
        const isSelected = selectedAssetId === asset.id;
        const iconSymbol =
          asset.type === 'HEAVY_CONVOY'
            ? '🚚'
            : asset.type === 'HELICOPTER'
            ? '🚁'
            : asset.type === 'RIVER_BARGE'
            ? '🚢'
            : '📡';

        const assetIcon = L.divIcon({
          className: 'custom-asset-icon',
          html: `
            <div class="relative group cursor-pointer">
              <div class="w-8 h-8 rounded-lg bg-white border ${
                isSelected ? 'border-blue-600 ring-3 ring-blue-400/40' : 'border-slate-300'
              } flex items-center justify-center text-sm shadow-md">
                ${iconSymbol}
              </div>
              <div class="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-slate-900 px-1.5 py-0.2 rounded text-[9px] font-mono text-white whitespace-nowrap shadow-xs">
                ${asset.callsign.split('-')[0]}
              </div>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        const marker = L.marker([asset.currentLat, asset.currentLng], { icon: assetIcon });
        marker.on('click', () => {
          if (onSelectAsset) onSelectAsset(asset);
        });

        marker.bindTooltip(
          `<b>${asset.callsign}</b><br/>Status: ${asset.status} • Speed: ${asset.speedKmh} km/h<br/>Cargo: ${asset.cargoDescription}`,
          { sticky: true }
        );

        layerGroup.addLayer(marker);
      });
    }

    // 5. Draw 48h Verified Incident Blips
    if (showIncidentsLayer && incidents.length > 0) {
      incidents.forEach((inc) => {
        const color = inc.severity === 'CRITICAL' ? 'bg-red-600' : inc.severity === 'HIGH' ? 'bg-amber-600' : 'bg-yellow-500';

        const incIcon = L.divIcon({
          className: 'custom-inc-icon',
          html: `
            <div class="w-6 h-6 rounded-full ${color} text-white flex items-center justify-center font-black text-xs shadow-md border-2 border-white cursor-pointer animate-pulse">
              !
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const marker = L.marker([inc.lat, inc.lng], { icon: incIcon });
        marker.on('click', () => {
          if (onSelectIncident) onSelectIncident(inc);
        });

        marker.bindPopup(`
          <div class="p-1 space-y-1 max-w-xs">
            <div class="font-bold text-red-700 text-xs">${inc.title}</div>
            <div class="text-[10px] text-slate-500 font-mono">Source: ${inc.source} (Verified 48h)</div>
            <div class="text-[11px] text-slate-700">${inc.summary}</div>
          </div>
        `);

        layerGroup.addLayer(marker);
      });
    }
  }, [
    routes,
    selectedRouteId,
    assets,
    selectedAssetId,
    incidents,
    showAssetsLayer,
    showIncidentsLayer,
    showHazardsLayer,
    showH3HexLayer,
    showWaypointsLayer,
  ]);

  const zoomIn = () => mapInstanceRef.current?.zoomIn();
  const zoomOut = () => mapInstanceRef.current?.zoomOut();
  const resetAssamView = () => mapInstanceRef.current?.setView([26.25, 92.55], 8);

  return (
    <div className={`relative w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-50 shadow-xs ${className}`}>
      {/* Map Container Element */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Top Floating Map Controls & Overlays */}
      <div className="absolute top-3 left-3 z-10 flex items-center space-x-2 bg-white/95 backdrop-blur border border-slate-200 rounded-lg p-1.5 shadow-sm text-xs font-mono">
        <span className="flex items-center gap-1.5 px-2 py-0.5 text-blue-700 font-bold">
          <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
          ASSAM GEODATA ENGINE
        </span>
        <span className="text-slate-300">|</span>
        <span className="text-slate-600 font-medium">26.25°N, 92.55°E</span>
      </div>

      {/* Layer Visibility Toggle Bar */}
      {showLayersControl && (
        <div className="absolute top-3 right-3 z-10 flex items-center space-x-1.5 bg-white/95 backdrop-blur border border-slate-200 rounded-lg p-1 shadow-sm">
          <button
            onClick={() => setShowH3HexLayer(!showH3HexLayer)}
            className={`px-2 py-1 rounded text-xs font-mono flex items-center gap-1 transition ${
              showH3HexLayer ? 'bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Toggle Uber H3 Spatial Risk Hexagons"
          >
            <Hexagon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">H3 Hex</span>
          </button>
          <button
            onClick={() => setShowAssetsLayer(!showAssetsLayer)}
            className={`px-2 py-1 rounded text-xs font-mono flex items-center gap-1 transition ${
              showAssetsLayer ? 'bg-blue-50 border border-blue-200 text-blue-700 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Toggle Fleet Asset Tracking"
          >
            <Truck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Fleet</span>
          </button>
          <button
            onClick={() => setShowIncidentsLayer(!showIncidentsLayer)}
            className={`px-2 py-1 rounded text-xs font-mono flex items-center gap-1 transition ${
              showIncidentsLayer ? 'bg-red-50 border border-red-200 text-red-700 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Toggle 48h Verified Incident Blips"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">48h Alerts</span>
          </button>
          <button
            onClick={() => setShowHazardsLayer(!showHazardsLayer)}
            className={`px-2 py-1 rounded text-xs font-mono flex items-center gap-1 transition ${
              showHazardsLayer ? 'bg-amber-50 border border-amber-200 text-amber-700 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Toggle Hydrological & Landslide Risk Zones"
          >
            <Wind className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Hazards</span>
          </button>
        </div>
      )}

      {/* Bottom Right Zoom & Center Controls */}
      <div className="absolute bottom-3 right-3 z-10 flex flex-col space-y-1 bg-white/95 backdrop-blur border border-slate-200 rounded-lg p-1 shadow-sm">
        <button
          onClick={zoomIn}
          className="p-1.5 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded transition"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={zoomOut}
          className="p-1.5 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded transition"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={resetAssamView}
          className="p-1.5 text-blue-700 hover:text-blue-900 hover:bg-slate-100 rounded transition font-mono text-[10px] font-bold"
          title="Reset to Full Assam Extent"
        >
          FIT
        </button>
      </div>

      {/* Bottom Left Legend */}
      <div className="absolute bottom-3 left-3 z-10 hidden sm:flex items-center space-x-3 bg-white/95 backdrop-blur border border-slate-200 px-3 py-1.5 rounded-lg text-[11px] font-mono text-slate-600 shadow-sm">
        <div className="flex items-center space-x-1.5">
          <span className="w-3 h-1 bg-blue-600 rounded-full" />
          <span className="font-semibold text-slate-800">Primary Route</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-3 h-1 bg-slate-400 border-b border-dashed border-slate-600" />
          <span>Bypass</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-indigo-200 border border-indigo-400" />
          <span>H3 Hex Grid</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-2 h-2 rounded-full bg-red-600" />
          <span>48h Alert</span>
        </div>
      </div>
    </div>
  );
};

