/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * NEURA AI Enterprise Operations & Logistics Command Platform - Type Definitions
 */

export type OperationalStatusMode = 'NORMAL' | 'ELEVATED' | 'CRISIS' | 'DRILL';

export type NavigationTab =
  | 'DASHBOARD'
  | 'TERRAIN'
  | 'ROUTE'
  | 'OPTIMIZER'
  | 'SIMULATOR'
  | 'AUDIT'
  | 'EMERGENCY'
  | 'PROVENANCE';

export interface LocationPoint {
  id: string;
  name: string;
  district: string;
  lat: number;
  lng: number;
  elevation: number; // meters
  type: 'CITY' | 'HUB' | 'WAYPOINT' | 'CHECKPOINT' | 'BRIDGE' | 'HOSPITAL';
  riverProximityKm?: number;
  isFloodProne?: boolean;
  isLandslideProne?: boolean;
}

export interface District {
  id: string;
  name: string;
  headquarters: string;
  division: 'Lower Assam' | 'Upper Assam' | 'Central Assam' | 'North Assam' | 'Barak Valley' | 'Hills';
  population: number;
  areaSqKm: number;
  centerLat: number;
  centerLng: number;
  highways: string[];
}

export interface WeatherCondition {
  tempC: number;
  condition: 'Clear' | 'Partly Cloudy' | 'Overcast' | 'Light Rain' | 'Heavy Monsoon' | 'Thunderstorm' | 'Dense Fog';
  rainfallMm: number;
  rainfallProbability: number; // 0-100
  windSpeedKmh: number;
  visibilityKm: number;
  humidityPercent: number;
  riverGaugeLevelM?: number; // relative to danger mark
  source: string;
  updatedAt: string;
  isCached: boolean;
  cacheAgeSeconds?: number;
}

export interface IncidentRecord {
  id: string;
  title: string;
  corridor: string;
  district: string;
  lat: number;
  lng: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'ACTIVE' | 'MONITORING' | 'RESOLVED' | 'ESCALATED';
  source: 'Assam Tribune' | 'News18 Assam' | 'The Hindu Assam' | 'ASDMA Emergency Dispatch' | 'NHAI Telemetry';
  publishedAt: string; // ISO 8601 (Strict 48h filter)
  url: string;
  summary: string;
  affectedSegment: string;
  clearanceEtaMin?: number;
  assignedUnit?: string;
  coordinates: [number, number];
}

export interface RouteWaypoint {
  name: string;
  lat: number;
  lng: number;
  elevationM: number;
  segmentDistanceKm: number;
  segmentDurationMin: number;
  roadQualityScore: number; // 0-100
  floodRiskLevel: 'NONE' | 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE';
  landslideRiskLevel: 'NONE' | 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE';
  weather: WeatherCondition;
}

export interface RouteCandidate {
  id: string;
  name: string;
  tag: 'RECOMMENDED' | 'FASTEST' | 'SAFEST' | 'ALL_WEATHER' | 'STRATEGIC_BYPASS';
  viaHighway: string;
  distanceKm: number;
  durationMinutes: number;
  riskScore: number; // Deterministic 0-100
  accessibilityScore: number; // Deterministic 0-100
  fuelEstimateLiters: number;
  bridgeCrossings: number;
  unpavedKm: number;
  activeIncidentsCount: number;
  criticalPoints: string[];
  waypoints: RouteWaypoint[];
  geometryCoordinates: [number, number][]; // Lat, Lng polyline
  scoreBreakdown: {
    terrainPenalty: number;
    weatherPenalty: number;
    incidentPenalty: number;
    roadQualityFactor: number;
    bridgeBottleneckRisk: number;
    emergencyAccessScore: number;
  };
  recommendationExplanation: string;
}

export interface RouteAnalysisResult {
  analysisId: string;
  source: LocationPoint;
  destination: LocationPoint;
  timestamp: string;
  selectedRouteId: string;
  routes: RouteCandidate[];
  recommendedRouteId: string;
  weatherSummary: {
    minVisibilityKm: number;
    maxRainfallMm: number;
    highRiskCorridors: string[];
  };
  incidentCountIn48h: number;
  incidents: IncidentRecord[];
  provenance: {
    routingEngine: string;
    weatherSource: string;
    incidentSources: string[];
    demDataset: string;
    deterministicSeed: string;
    calculatedAt: string;
  };
  aiExplanation?: string;
}

export interface LogisticsAsset {
  id: string;
  callsign: string;
  type: 'HEAVY_CONVOY' | 'SUPPLY_TRUCK' | 'AMBULANCE' | 'HELICOPTER' | 'RIVER_BARGE' | 'RECON_DRONE';
  status: 'IN_TRANSIT' | 'STANDBY' | 'MAINTENANCE' | 'DISPATCHED' | 'CRITICAL_HOLD';
  assignedCorridor: string;
  currentLat: number;
  currentLng: number;
  speedKmh: number;
  fuelPercent: number;
  cargoWeightTons: number;
  cargoDescription: string;
  driverOrPilot: string;
  origin: string;
  destination: string;
  eta: string;
  healthStatus: 'OPTIMAL' | 'WARNING' | 'ALERT';
}

export interface ScenarioParameter {
  id: string;
  name: string;
  category: 'METEOROLOGY' | 'HYDROLOGY' | 'INFRASTRUCTURE' | 'LOGISTICS' | 'FORCE_MAJEURE';
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  description: string;
}

export interface ScenarioDefinition {
  id: string;
  name: string;
  description: string;
  severity: 'MODERATE' | 'SEVERE' | 'CATASTROPHIC';
  historicalReference?: string;
  affectedDistricts: string[];
  parameters: Record<string, number>;
  projectedOutcomes: {
    corridorThroughputDropPercent: number;
    avgEtaDelayMinutes: number;
    strandedCargoTons: number;
    riskScoreSpikePercent: number;
    criticalBridgeClosures: number;
  };
  timelineEvents: {
    hour: number;
    title: string;
    description: string;
    severity: 'INFO' | 'WARNING' | 'CRITICAL';
    affectedHighway: string;
  }[];
}

export interface DecisionRecord {
  id: string;
  timestamp: string;
  actor: {
    id: string;
    name: string;
    role: string;
    department: string;
  };
  actionType: 'ROUTE_APPROVAL' | 'CONVOY_DISPATCH' | 'EMERGENCY_ESCALATION' | 'CORRIDOR_SHUTDOWN' | 'RESOURCE_REALLOCATION' | 'POLICY_OVERRIDE';
  summary: string;
  corridor: string;
  reasoning: string;
  inputVectorHash: string;
  decisionHash: string; // SHA-256
  evidenceData: Record<string, any>;
  approvalStatus: 'VERIFIED' | 'SYSTEM_ENFORCED' | 'MANUAL_OVERRIDE' | 'REJECTED';
  riskScoreAtDecision: number;
  affectedAssets: string[];
}

export interface EmergencyIncident {
  id: string;
  title: string;
  type: 'LANDSLIDE' | 'RIVER_BREACH' | 'BRIDGE_STRUCTURAL_FAIL' | 'ROAD_COLLAPSE' | 'CONVOY_DISTRESS' | 'CIVIL_HAZARD';
  severityLevel: 1 | 2 | 3 | 4; // 4 = Highest
  district: string;
  locationName: string;
  lat: number;
  lng: number;
  detectedAt: string;
  escalationStatus: 'UNACKNOWLEDGED' | 'ACTIVE_RESPONSE' | 'CONTAINED' | 'STAND_DOWN';
  casualties: number;
  strandedVehicles: number;
  assignedTeams: {
    unitName: string;
    type: 'NDRF' | 'SDRF' | 'ASSAM_RIFLES' | 'CIVIL_DEFENSE' | 'BRO';
    etaMinutes: number;
    personnelCount: number;
    status: 'EN_ROUTE' | 'ON_SCENE' | 'COMPLETED';
  }[];
  evacuationRouteRecommended: string;
  commsLog: {
    timestamp: string;
    sender: string;
    message: string;
  }[];
}

export interface DataFeedProvenance {
  id: string;
  feedName: string;
  category: 'METEOROLOGY' | 'HYDROLOGY' | 'ROAD_TELEMETRY' | 'NEWS_INTELLIGENCE' | 'GEOSPATIAL_DEM' | 'DISASTER_AUTHORITY';
  provider: string;
  endpoint: string;
  updateFrequencySec: number;
  lastUpdated: string;
  freshnessSeconds: number;
  reliabilityScore: number; // 0-100%
  status: 'ONLINE' | 'DEGRADED' | 'STALE' | 'OFFLINE';
  sampleCount24h: number;
  validationStatus: 'VALIDATED' | 'WARNING' | 'PARSING_ERROR';
  schemaVersion: string;
  transformationPipeline: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'USER' | 'NEURA_AI' | 'SYSTEM';
  text: string;
  timestamp: string;
  structuredData?: {
    type: 'ROUTE_SUGGESTION' | 'CORRIDOR_ALERT' | 'RISK_SUMMARY' | 'ASSET_STATUS';
    routeAnalysisId?: string;
    source?: string;
    destination?: string;
    riskScore?: number;
    accessibilityScore?: number;
    corridorName?: string;
  };
}

// ----------------------------------------------------
// TIER 1: VRP & Fleet Optimization Types (PyVRP / Google OR-Tools)
// ----------------------------------------------------
export interface VrpDeliveryStop {
  id: string;
  name: string;
  district: string;
  lat: number;
  lng: number;
  demandKg: number; // e.g. 500kg medicine / 2000kg ration
  timeWindowStart: string; // "08:00"
  timeWindowEnd: string; // "16:00"
  serviceTimeMinutes: number; // 20 min unloading
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  cargoCategory: 'MEDICAL' | 'FOOD_RATIONS' | 'WATER_PURIFIERS' | 'SHELTER_KITS' | 'RECON_EQUIP';
}

export interface VrpFleetVehicle {
  id: string;
  name: string;
  type: '4X4_MAHINDRA_BOLERO' | '10T_ASHOK_LEYLAND' | 'ICU_AMBULANCE' | 'BRAHMAPUTRA_RIVER_BARGE';
  capacityKg: number;
  maxTravelHours: number;
  speedKmh: number;
  costPerKm: number;
  fuelType: 'DIESEL' | 'ELECTRIC' | 'MARINE_FUEL';
  startDepot: string;
}

export interface VrpVehicleRouteAssignment {
  vehicleId: string;
  vehicleName: string;
  vehicleType: string;
  stops: {
    sequenceNumber: number;
    stopId: string;
    stopName: string;
    district: string;
    lat: number;
    lng: number;
    arrivalEstimate: string;
    departureEstimate: string;
    demandDeliveredKg: number;
    cumulativeLoadKg: number;
  }[];
  totalDistanceKm: number;
  totalDurationMinutes: number;
  totalPayloadKg: number;
  capacityUtilizationPercent: number;
  polylineGeometry: [number, number][];
  isFeasible: boolean;
  warnings?: string[];
}

export interface VrpOptimizationResult {
  runId: string;
  solverEngine: 'PyVRP (Genetic Local Search Engine)' | 'Google OR-Tools (Constraint Programming & VRPTW)' | 'pgRouting Multi-Topology Matrix';
  timestamp: string;
  totalDistanceKm: number;
  totalDurationMinutes: number;
  totalDeliveredPayloadKg: number;
  unassignedStops: string[];
  vehicleRoutes: VrpVehicleRouteAssignment[];
  costIndexRupees: number;
  fleetUtilizationPercent: number;
  computationalTimeMs: number;
}

// ----------------------------------------------------
// TIER 2: Uber H3 Hexagonal Spatial Risk Grid Types
// ----------------------------------------------------
export interface H3HexCell {
  h3Index: string;
  centerLat: number;
  centerLng: number;
  resolution: number;
  riskScore: number; // 0 - 100
  floodRiskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  landslideIndex: number;
  accessibilityIndex: number;
  boundaryCoordinates: [number, number][];
  district: string;
}

// ----------------------------------------------------
// TIER 3: Multi-City Open-Meteo & SACHET NDMA Types
// ----------------------------------------------------
export interface MultiCityWeatherPoint {
  cityId: string;
  cityName: string;
  district: string;
  lat: number;
  lng: number;
  temperatureC: number;
  apparentTempC: number;
  weatherCode: number;
  weatherDescription: string;
  precipitationMm: number;
  precipitationProbability: number;
  windSpeedKmh: number;
  windGustsKmh: number;
  humidityPercent: number;
  riskCategory: 'NOMINAL' | 'MODERATE' | 'SEVERE' | 'HAZARDOUS';
  source: 'Open-Meteo API (Live)' | 'IMD Regional AWS Radar' | 'Cached Synthetic';
  updatedAt: string;
}

export interface SachetNdmaAlert {
  id: string;
  identifier: string;
  sentAt: string;
  headline: string;
  event: string;
  urgency: 'Immediate' | 'Expected' | 'Future';
  severity: 'Extreme' | 'Severe' | 'Moderate' | 'Minor';
  certainty: 'Observed' | 'Likely' | 'Possible';
  affectedArea: string;
  description: string;
  instruction: string;
  source: 'SACHET NDMA Portal (sachet.ndma.gov.in) & ASDMA';
  webUrl: string;
}

export interface OpenSourceRepoIntegration {
  name: string;
  repo: string;
  stars: string;
  license: string;
  tier: 'TIER 1' | 'TIER 2' | 'TIER 3';
  capability: string;
  status: 'ACTIVE_INTEGRATED' | 'LIVE_FEED' | 'ENGINE_ONLINE';
  liveMetrics?: string;
  docsUrl: string;
}
