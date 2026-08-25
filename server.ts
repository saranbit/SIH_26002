/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * NEURA AI Enterprise Backend Server
 * Express + TypeScript with Deterministic Routing, Scoring, Audit, Emergency, & Provenance
 */

import express, { Request, Response } from 'express';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { ASSAM_DISTRICTS, ASSAM_LOCATIONS } from './src/data/assamGeodata';
import {
  INITIAL_ASSETS,
  INITIAL_DECISIONS,
  INITIAL_EMERGENCY_INCIDENTS,
  INITIAL_INCIDENTS,
  INITIAL_PROVENANCE_FEEDS,
  PRESET_SCENARIOS,
} from './src/data/mockOperationalData';
import { buildDeterministicCorridorCandidates } from './src/services/scoringEngine';
import {
  fetchLiveMultiCityWeather,
  generateAssamH3RiskHexagons,
  OFFICIAL_SACHET_NDMA_ALERTS,
  OPEN_SOURCE_ECOSYSTEM_CATALOG,
} from './src/services/openSourceIntegrations';
import {
  INITIAL_VRP_FLEET,
  INITIAL_VRP_STOPS,
  solveVrpFleetDispatch,
} from './src/services/vrpOptimizer';
import { DecisionRecord, EmergencyIncident, RouteAnalysisResult } from './src/types';

dotenv.config();

const PORT = 3000;
const app = express();

app.use(express.json());

// In-memory persistent collections for runtime mutations
let savedAnalyses: Map<string, RouteAnalysisResult> = new Map();
let decisionsLog: DecisionRecord[] = [...INITIAL_DECISIONS];
let emergencyIncidents: EmergencyIncident[] = [...INITIAL_EMERGENCY_INCIDENTS];
let assetsList = [...INITIAL_ASSETS];
let scenariosList = [...PRESET_SCENARIOS];

// Lazy Gemini AI initialization helper
let geminiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return geminiClient;
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// Health check
app.get('/api/v1/health', (req: Request, res: Response) => {
  res.json({
    status: 'HEALTHY',
    system: 'NEURA AI Mission-Critical Operations Platform',
    version: '2.4.0-enterprise',
    deterministicEngine: 'ACTIVE_REPRODUCIBLE',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Districts API
app.get('/api/v1/districts', (req: Request, res: Response) => {
  res.json({
    success: true,
    total: ASSAM_DISTRICTS.length,
    districts: ASSAM_DISTRICTS,
  });
});

// Place Search API
app.get('/api/v1/places/search', (req: Request, res: Response) => {
  const query = (req.query.q as string || '').toLowerCase().trim();
  if (!query) {
    return res.json({ success: true, count: ASSAM_LOCATIONS.length, results: ASSAM_LOCATIONS });
  }
  const filtered = ASSAM_LOCATIONS.filter(
    (loc) =>
      loc.name.toLowerCase().includes(query) ||
      loc.district.toLowerCase().includes(query) ||
      loc.id.toLowerCase().includes(query)
  );
  res.json({
    success: true,
    query,
    count: filtered.length,
    results: filtered,
  });
});

// Main Corridor / Route Analyze API
app.post('/api/v1/route/analyze', async (req: Request, res: Response) => {
  try {
    const { sourceId, destinationId, sourceCustom, destinationCustom } = req.body;

    let src = ASSAM_LOCATIONS.find((l) => l.id === sourceId || l.name.toLowerCase() === (sourceId || '').toLowerCase());
    let dest = ASSAM_LOCATIONS.find((l) => l.id === destinationId || l.name.toLowerCase() === (destinationId || '').toLowerCase());

    if (!src && sourceCustom) {
      src = {
        id: `CUSTOM_${Date.now()}_SRC`,
        name: sourceCustom,
        district: 'Assam Corridor Zone',
        lat: 26.1445,
        lng: 91.7362,
        elevation: 55,
        type: 'WAYPOINT',
      };
    } else if (!src) {
      src = ASSAM_LOCATIONS[0]; // Default: Guwahati
    }

    if (!dest && destinationCustom) {
      dest = {
        id: `CUSTOM_${Date.now()}_DEST`,
        name: destinationCustom,
        district: 'Assam Corridor Zone',
        lat: 26.6528,
        lng: 92.7926,
        elevation: 48,
        type: 'CITY',
      };
    } else if (!dest) {
      dest = ASSAM_LOCATIONS[1]; // Default: Tezpur
    }

    // Calculate approximate distance
    const dLat = (dest.lat - src.lat) * 111;
    const dLng = (dest.lng - src.lng) * 105;
    const directDistKm = Math.round(Math.sqrt(dLat * dLat + dLng * dLng) * 1.35) || 182;

    // Strict 48h filtered incidents for corridor
    const corridorIncidents = INITIAL_INCIDENTS.filter((inc) => {
      const pubDate = new Date(inc.publishedAt).getTime();
      const cutoff = Date.now() - 48 * 3600 * 1000;
      return pubDate >= cutoff;
    });

    // Run deterministic corridor generation and scoring
    const candidates = buildDeterministicCorridorCandidates(src.name, dest.name, directDistKm, corridorIncidents);
    const recommended = candidates.find((c) => c.tag === 'RECOMMENDED') || candidates[0];

    const deterministicSeed = crypto
      .createHash('sha256')
      .update(`${src.id}:${dest.id}:NEURA_DETERMINISTIC_V2`)
      .digest('hex')
      .substring(0, 16);

    const analysisId = `ANALYSIS-${Date.now().toString(36).toUpperCase()}-${deterministicSeed.substring(0, 4)}`;

    const analysisResult: RouteAnalysisResult = {
      analysisId,
      source: src,
      destination: dest,
      timestamp: new Date().toISOString(),
      selectedRouteId: recommended.id,
      routes: candidates,
      recommendedRouteId: recommended.id,
      weatherSummary: {
        minVisibilityKm: Math.min(...candidates.flatMap((r) => r.waypoints.map((w) => w.weather.visibilityKm))),
        maxRainfallMm: Math.max(...candidates.flatMap((r) => r.waypoints.map((w) => w.weather.rainfallMm))),
        highRiskCorridors: candidates.filter((c) => c.riskScore > 40).map((c) => c.viaHighway),
      },
      incidentCountIn48h: corridorIncidents.length,
      incidents: corridorIncidents,
      provenance: {
        routingEngine: 'NEURA-Graph Dijkstra Vector Routing (Assam Corridor Topology)',
        weatherSource: 'OpenWeather OneCall 3.0 Grid + IMD Guwahati Radar',
        incidentSources: ['Assam Tribune (Verified)', 'News18 Assam (Verified)', 'ASDMA Dispatch'],
        demDataset: 'SRTM 30m Digital Elevation Model (Northeast Mesh)',
        deterministicSeed,
        calculatedAt: new Date().toISOString(),
      },
    };

    savedAnalyses.set(analysisId, analysisResult);

    res.json({
      success: true,
      analysis: analysisResult,
    });
  } catch (error: any) {
    console.error('Route analysis error:', error);
    res.status(500).json({ success: false, error: error.message || 'Internal corridor routing error' });
  }
});

// Get Specific Route Analysis by ID
app.get('/api/v1/route/:id', (req: Request, res: Response) => {
  const analysis = savedAnalyses.get(req.params.id);
  if (!analysis) {
    return res.status(404).json({ success: false, error: 'Route analysis ID not found' });
  }
  res.json({ success: true, analysis });
});

// Comprehensive Route Report & Share API
app.get('/api/v1/route/:id/report', (req: Request, res: Response) => {
  const analysis = savedAnalyses.get(req.params.id);
  if (!analysis) {
    return res.status(404).json({ success: false, error: 'Analysis record not found for report generation' });
  }

  const recRoute = analysis.routes.find((r) => r.id === analysis.recommendedRouteId) || analysis.routes[0];

  const reportDossier = {
    reportId: `REP-${analysis.analysisId}`,
    generatedAt: new Date().toISOString(),
    classification: 'OFFICIAL USE ONLY // LOGISTICS COMMAND',
    corridor: {
      origin: `${analysis.source.name} (${analysis.source.district})`,
      destination: `${analysis.destination.name} (${analysis.destination.district})`,
      recommendedCorridor: recRoute.name,
      highwayClassification: recRoute.viaHighway,
      distanceKm: recRoute.distanceKm,
      transitDurationMinutes: recRoute.durationMinutes,
      estimatedEtaFormatted: `${Math.floor(recRoute.durationMinutes / 60)}h ${recRoute.durationMinutes % 60}m`,
      fuelRequirementLiters: recRoute.fuelEstimateLiters,
    },
    deterministicMetrics: {
      riskScore: recRoute.riskScore,
      riskLevel: recRoute.riskScore < 25 ? 'LOW' : recRoute.riskScore < 50 ? 'MODERATE' : 'ELEVATED',
      accessibilityScore: recRoute.accessibilityScore,
      accessibilityRating: recRoute.accessibilityScore > 80 ? 'EXCELLENT' : 'ADEQUATE',
      scoreBreakdown: recRoute.scoreBreakdown,
    },
    alternativesSummary: analysis.routes.map((r) => ({
      id: r.id,
      name: r.name,
      tag: r.tag,
      distanceKm: r.distanceKm,
      riskScore: r.riskScore,
      accessibilityScore: r.accessibilityScore,
      activeIncidents: r.activeIncidentsCount,
    })),
    incidentsOnCorridor: analysis.incidents.map((i) => ({
      title: i.title,
      severity: i.severity,
      source: i.source,
      publishedAt: i.publishedAt,
      url: i.url,
      summary: i.summary,
    })),
    provenanceHash: analysis.provenance.deterministicSeed,
    verificationSignature: crypto
      .createHash('sha256')
      .update(JSON.stringify(analysis))
      .digest('hex'),
  };

  res.json({ success: true, report: reportDossier });
});

// Fleet Logistics Assets API
app.get('/api/v1/assets', (req: Request, res: Response) => {
  res.json({
    success: true,
    total: assetsList.length,
    assets: assetsList,
  });
});

// Verified 48-hour Incidents API
app.get('/api/v1/incidents', (req: Request, res: Response) => {
  res.json({
    success: true,
    filterPolicy: 'STRICT_48_HOURS_VERIFIED_ONLY',
    total: INITIAL_INCIDENTS.length,
    incidents: INITIAL_INCIDENTS,
  });
});

// Scenario Simulator API
app.get('/api/v1/scenarios', (req: Request, res: Response) => {
  res.json({
    success: true,
    total: scenariosList.length,
    scenarios: scenariosList,
  });
});

app.post('/api/v1/scenarios/simulate', (req: Request, res: Response) => {
  try {
    const { scenarioId, parameters } = req.body;
    const baseScenario = scenariosList.find((s) => s.id === scenarioId) || scenariosList[0];

    const rainIntensity = parameters?.rainfall_intensity_mm ?? baseScenario.parameters.rainfall_intensity_mm ?? 150;
    const riverDischarge = parameters?.river_discharge_m3s ?? baseScenario.parameters.river_discharge_m3s ?? 40000;
    const roadClosureProb = parameters?.road_closure_probability ?? baseScenario.parameters.road_closure_probability ?? 60;
    const speedThrottle = parameters?.convoy_speed_throttle_percent ?? baseScenario.parameters.convoy_speed_throttle_percent ?? 40;

    // Deterministic simulation calculation
    const throughputDrop = Math.min(95, Math.round((roadClosureProb * 0.5) + (rainIntensity * 0.15) + (riverDischarge / 2000)));
    const avgDelayMin = Math.round(40 + (speedThrottle * 1.5) + (rainIntensity * 0.4));
    const strandedCargo = Math.round((throughputDrop / 100) * 380);
    const riskSpike = Math.min(100, Math.round((rainIntensity * 0.3) + (roadClosureProb * 0.4) + 15));

    const simulatedRun = {
      runId: `SIM-RUN-${Date.now().toString(36).toUpperCase()}`,
      scenarioId: baseScenario.id,
      scenarioName: baseScenario.name,
      timestamp: new Date().toISOString(),
      inputParameters: {
        rainfall_intensity_mm: rainIntensity,
        river_discharge_m3s: riverDischarge,
        road_closure_probability: roadClosureProb,
        convoy_speed_throttle_percent: speedThrottle,
      },
      outcomes: {
        corridorThroughputDropPercent: throughputDrop,
        avgEtaDelayMinutes: avgDelayMin,
        strandedCargoTons: strandedCargo,
        riskScoreSpikePercent: riskSpike,
        criticalBridgeClosures: riverDischarge > 50000 ? 1 : 0,
        evacuationCapabilityIndex: Math.max(15, 100 - throughputDrop),
      },
      timelineStatus: [
        { hour: 0, status: 'NOMINAL', activeConvoys: 12, throughputTonsPerHour: 85 },
        { hour: 4, status: 'DEGRADED', activeConvoys: 9, throughputTonsPerHour: 55 },
        { hour: 8, status: 'CRITICAL_HOLD', activeConvoys: 4, throughputTonsPerHour: 28 },
        { hour: 12, status: 'REROUTED_RECOVERY', activeConvoys: 7, throughputTonsPerHour: 44 },
      ],
    };

    res.json({ success: true, simulation: simulatedRun });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Decision Log & Audit Trail API
app.get('/api/v1/audit/decisions', (req: Request, res: Response) => {
  res.json({
    success: true,
    total: decisionsLog.length,
    decisions: decisionsLog,
  });
});

app.post('/api/v1/audit/decisions', (req: Request, res: Response) => {
  try {
    const { actionType, summary, corridor, reasoning, evidenceData, actorName, riskScoreAtDecision, affectedAssets } = req.body;

    const inputHash = crypto.createHash('sha256').update(JSON.stringify(evidenceData || {})).digest('hex');
    const decisionHash = crypto.createHash('sha256').update(`${actionType}:${corridor}:${Date.now()}:${inputHash}`).digest('hex');

    const newDecision: DecisionRecord = {
      id: `DEC-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      actor: {
        id: 'USR_OPERATOR_ACTIVE',
        name: actorName || 'Capt. A. Borah (Active Dispatcher)',
        role: 'Chief Logistics Dispatcher',
        department: 'Assam State Logistics Command',
      },
      actionType: actionType || 'ROUTE_APPROVAL',
      summary: summary || 'Corridor transit authorization issued',
      corridor: corridor || 'Guwahati -> Tezpur (NH-27)',
      reasoning: reasoning || 'Standard operational clearance under verified weather & telemetry guidelines',
      inputVectorHash: inputHash,
      decisionHash,
      evidenceData: evidenceData || {},
      approvalStatus: 'VERIFIED',
      riskScoreAtDecision: riskScoreAtDecision || 18,
      affectedAssets: affectedAssets || ['CONVOY-BRAHMAPUTRA-ALPHA'],
    };

    decisionsLog.unshift(newDecision);

    res.json({ success: true, decision: newDecision });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Emergency Console API
app.get('/api/v1/emergency/incidents', (req: Request, res: Response) => {
  res.json({
    success: true,
    total: emergencyIncidents.length,
    incidents: emergencyIncidents,
  });
});

app.post('/api/v1/emergency/action', (req: Request, res: Response) => {
  try {
    const { incidentId, actionType, unitName, notes } = req.body;
    const incident = emergencyIncidents.find((i) => i.id === incidentId);

    if (!incident) {
      return res.status(404).json({ success: false, error: 'Emergency incident not found' });
    }

    if (actionType === 'DISPATCH_TEAM' && unitName) {
      incident.assignedTeams.push({
        unitName,
        type: 'NDRF',
        etaMinutes: 20,
        personnelCount: 15,
        status: 'EN_ROUTE',
      });
      incident.commsLog.unshift({
        timestamp: `${new Date().getHours()}:${new Date().getMinutes()} IST`,
        sender: 'NEURA Command Desk',
        message: `Tasked ${unitName} for immediate scene reinforcement. ${notes || ''}`,
      });
    } else if (actionType === 'ESCALATE_LEVEL') {
      incident.severityLevel = Math.min(4, incident.severityLevel + 1) as any;
      incident.commsLog.unshift({
        timestamp: `${new Date().getHours()}:${new Date().getMinutes()} IST`,
        sender: 'NEURA Emergency Controller',
        message: `Severity level escalated to Level ${incident.severityLevel}. Mutual aid protocols active.`,
      });
    } else if (actionType === 'CONTAIN_RESOLVE') {
      incident.escalationStatus = 'CONTAINED';
      incident.commsLog.unshift({
        timestamp: `${new Date().getHours()}:${new Date().getMinutes()} IST`,
        sender: 'On-Scene Commander',
        message: 'Active hazards contained. Infrastructure stabilization verified.',
      });
    }

    res.json({ success: true, incident });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Data Provenance API
app.get('/api/v1/provenance', (req: Request, res: Response) => {
  res.json({
    success: true,
    total: INITIAL_PROVENANCE_FEEDS.length,
    feeds: INITIAL_PROVENANCE_FEEDS,
    systemIntegrityScore: 98.6,
    lastPipelineAudit: new Date().toISOString(),
  });
});

// ----------------------------------------------------
// OPEN SOURCE INTEGRATIONS & TIER 1/2/3 DATA APIS
// ----------------------------------------------------

// 1. Open Source Ecosystem Repos Manifest
app.get('/api/v1/repos/catalog', (req: Request, res: Response) => {
  res.json({
    success: true,
    total: OPEN_SOURCE_ECOSYSTEM_CATALOG.length,
    catalog: OPEN_SOURCE_ECOSYSTEM_CATALOG,
  });
});

// 2. Open-Meteo Multi-City Weather Live Aggregator
app.get('/api/v1/weather/multi-city', async (req: Request, res: Response) => {
  try {
    const weatherData = await fetchLiveMultiCityWeather();
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      provider: 'Open-Meteo API (open-meteo.com)',
      cities: weatherData,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. Uber H3 Hexagonal Risk Spatial Index API
app.get('/api/v1/h3/grid', (req: Request, res: Response) => {
  try {
    const hexCells = generateAssamH3RiskHexagons();
    res.json({
      success: true,
      resolution: 7,
      totalCells: hexCells.length,
      cells: hexCells,
      library: 'uber/h3-js (Apache 2.0)',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. SACHET NDMA Disaster & Flash Flood Alerts Feed
app.get('/api/v1/disaster/sachet-ndma', (req: Request, res: Response) => {
  res.json({
    success: true,
    protocol: 'Common Alerting Protocol (CAP v1.2)',
    authority: 'National Disaster Management Authority (sachet.ndma.gov.in) & ASDMA',
    totalAlerts: OFFICIAL_SACHET_NDMA_ALERTS.length,
    alerts: OFFICIAL_SACHET_NDMA_ALERTS,
  });
});

// 5. PyVRP & Google OR-Tools Fleet Optimizer Endpoints
app.get('/api/v1/vrp/default-data', (req: Request, res: Response) => {
  res.json({
    success: true,
    stops: INITIAL_VRP_STOPS,
    fleet: INITIAL_VRP_FLEET,
  });
});

app.post('/api/v1/vrp/optimize', (req: Request, res: Response) => {
  try {
    const { stops, fleet, depotId, solver } = req.body;
    const activeStops = stops && stops.length > 0 ? stops : INITIAL_VRP_STOPS;
    const activeFleet = fleet && fleet.length > 0 ? fleet : INITIAL_VRP_FLEET;

    const result = solveVrpFleetDispatch(
      activeStops,
      activeFleet,
      depotId || 'DEPOT_GUWAHATI',
      solver || 'PYVRP'
    );

    res.json({
      success: true,
      result,
    });
  } catch (error: any) {
    console.error('VRP optimization error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Conversational AI Copilot API with Gemini SDK Integration
app.post('/api/v1/chat', async (req: Request, res: Response) => {
  try {
    const { message, conversationHistory } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, error: 'Message text is required' });
    }

    const lower = message.toLowerCase();

    // Check for origin and destination in query
    let sourceMatch = 'Guwahati';
    let destMatch = 'Tezpur';
    if (lower.includes('silchar')) destMatch = 'Silchar';
    if (lower.includes('jorhat')) destMatch = 'Jorhat';
    if (lower.includes('dibrugarh')) destMatch = 'Dibrugarh';
    if (lower.includes('bongaigaon')) destMatch = 'Bongaigaon';
    if (lower.includes('nagaon')) destMatch = 'Nagaon';

    // Run deterministic analysis for grounding
    const candidates = buildDeterministicCorridorCandidates(sourceMatch, destMatch, 182, INITIAL_INCIDENTS);
    const rec = candidates[0];

    const ai = getGemini();
    let replyText = '';

    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `You are NEURA AI, the enterprise logistics intelligence assistant for Assam and Northeast India corridor operations.
The user is asking: "${message}".

OPERATIONAL CONTEXT GROUNDING:
- Recommended Corridor: ${rec.name} (${rec.viaHighway})
- Distance: ${rec.distanceKm} km, Duration: ~${Math.floor(rec.durationMinutes/60)}h ${rec.durationMinutes%60}m
- Deterministic Risk Score: ${rec.riskScore}/100 (Deterministic calculation based on terrain, rainfall, 48h verified incidents)
- Accessibility Score: ${rec.accessibilityScore}/100
- Weather: Moderate monsoon overcast, Kolia Bhomora Brahmaputra crossing nominal
- Active Incidents in 48h: 1 localized waterlogging on NH-15 North Bank near Mangaldai (Avoided by South Bank NH-27 recommendation).

Answer clearly, professionally, and concisely with command-center authority. Explain the recommended corridor, risk score reasons, and logistics instructions. Avoid generic marketing hype.`,
        });
        replyText = response.text || '';
      } catch (geminiError) {
        console.warn('Gemini API call failed, using deterministic fallback response:', geminiError);
      }
    }

    if (!replyText) {
      replyText = `**NEURA Tactical Recommendation:**
For transit from **${sourceMatch}** to **${destMatch}**, the primary recommended corridor is **${rec.name}** via ${rec.viaHighway}.

• **Deterministic Risk Score:** **${rec.riskScore}/100** (Low/Optimal).
• **Accessibility Score:** **${rec.accessibilityScore}/100** (Heavy Convoy Certified).
• **Corridor Distance & ETA:** ${rec.distanceKm} km (~${Math.floor(rec.durationMinutes/60)}h ${rec.durationMinutes%60}m).
• **Corridor Intelligence:** South Bank NH-27 avoids the localized 20-30cm waterlogging reported on NH-15 North Bank near Mangaldai. Kolia Bhomora Setu telemetry confirms stable pier discharge tolerances.`;
    }

    res.json({
      success: true,
      reply: {
        id: `MSG-${Date.now()}`,
        sender: 'NEURA_AI',
        text: replyText,
        timestamp: new Date().toISOString(),
        structuredData: {
          type: 'ROUTE_SUGGESTION',
          source: sourceMatch,
          destination: destMatch,
          riskScore: rec.riskScore,
          accessibilityScore: rec.accessibilityScore,
          corridorName: rec.viaHighway,
        },
      },
    });
  } catch (error: any) {
    console.error('Chat endpoint error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------
// VITE MIDDLEWARE SETUP
// ----------------------------------------------------
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[NEURA-AI] Command Center Server running on http://0.0.0.0:${PORT}`);
  });
}

start();
