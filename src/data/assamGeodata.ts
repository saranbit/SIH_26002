/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Authentic Assam Geographical Database, District Polygons, Settlement Hubs & Road Graphs
 */

import { District, LocationPoint } from '../types';

export const ASSAM_DISTRICTS: District[] = [
  { id: 'kamrup_m', name: 'Kamrup Metropolitan', headquarters: 'Guwahati', division: 'Lower Assam', population: 1253938, areaSqKm: 1528, centerLat: 26.1445, centerLng: 91.7362, highways: ['NH-27', 'NH-17', 'NH-15'] },
  { id: 'sonitpur', name: 'Sonitpur', headquarters: 'Tezpur', division: 'North Assam', population: 1924110, areaSqKm: 2077, centerLat: 26.6528, centerLng: 92.7926, highways: ['NH-15', 'NH-715', 'SH-3'] },
  { id: 'nagaon', name: 'Nagaon', headquarters: 'Nagaon', division: 'Central Assam', population: 2823768, areaSqKm: 3973, centerLat: 26.3452, centerLng: 92.6840, highways: ['NH-27', 'NH-715', 'NH-127'] },
  { id: 'jorhat', name: 'Jorhat', headquarters: 'Jorhat', division: 'Upper Assam', population: 1092256, areaSqKm: 2851, centerLat: 26.7509, centerLng: 94.2037, highways: ['NH-715', 'SH-1'] },
  { id: 'dibrugarh', name: 'Dibrugarh', headquarters: 'Dibrugarh', division: 'Upper Assam', population: 1326335, areaSqKm: 3381, centerLat: 27.4728, centerLng: 94.9120, highways: ['NH-15', 'NH-215', 'NH-515'] },
  { id: 'cachar', name: 'Cachar', headquarters: 'Silchar', division: 'Barak Valley', population: 1736617, areaSqKm: 3786, centerLat: 24.8333, centerLng: 92.7789, highways: ['NH-27', 'NH-37', 'NH-306'] },
  { id: 'dima_hasao', name: 'Dima Hasao', headquarters: 'Haflong', division: 'Hills', population: 214102, areaSqKm: 4888, centerLat: 25.1764, centerLng: 93.0169, highways: ['NH-27', 'SH-20'] },
  { id: 'karbi_anglong', name: 'Karbi Anglong', headquarters: 'Diphu', division: 'Hills', population: 956313, areaSqKm: 10434, centerLat: 25.8454, centerLng: 93.4323, highways: ['NH-29', 'NH-329'] },
  { id: 'bongaigaon', name: 'Bongaigaon', headquarters: 'Bongaigaon', division: 'Lower Assam', population: 738804, areaSqKm: 1724, centerLat: 26.4789, centerLng: 90.5653, highways: ['NH-27', 'NH-117'] },
  { id: 'lakhimpur', name: 'Lakhimpur', headquarters: 'North Lakhimpur', division: 'North Assam', population: 1042137, areaSqKm: 2277, centerLat: 27.2359, centerLng: 94.1037, highways: ['NH-15'] },
  { id: 'tinsukia', name: 'Tinsukia', headquarters: 'Tinsukia', division: 'Upper Assam', population: 1327929, areaSqKm: 3790, centerLat: 27.4922, centerLng: 95.3468, highways: ['NH-15', 'NH-315'] },
  { id: 'sivasagar', name: 'Sivasagar', headquarters: 'Sivasagar', division: 'Upper Assam', population: 1151050, areaSqKm: 2668, centerLat: 26.9826, centerLng: 94.6425, highways: ['NH-715'] },
  { id: 'golaghat', name: 'Golaghat', headquarters: 'Golaghat', division: 'Upper Assam', population: 1066888, areaSqKm: 3502, centerLat: 26.5167, centerLng: 93.9667, highways: ['NH-715', 'NH-129'] },
  { id: 'morigaon', name: 'Morigaon', headquarters: 'Morigaon', division: 'Central Assam', population: 957423, areaSqKm: 1551, centerLat: 26.2500, centerLng: 92.3333, highways: ['NH-27'] },
  { id: 'darrang', name: 'Darrang', headquarters: 'Mangaldai', division: 'North Assam', population: 928500, areaSqKm: 1585, centerLat: 26.4358, centerLng: 92.0353, highways: ['NH-15'] },
  { id: 'barpeta', name: 'Barpeta', headquarters: 'Barpeta', division: 'Lower Assam', population: 1693622, areaSqKm: 2682, centerLat: 26.3200, centerLng: 91.0000, highways: ['NH-27', 'NH-127B'] },
  { id: 'goalpara', name: 'Goalpara', headquarters: 'Goalpara', division: 'Lower Assam', population: 1008183, areaSqKm: 1824, centerLat: 26.1700, centerLng: 90.6200, highways: ['NH-17'] },
  { id: 'dhubri', name: 'Dhubri', headquarters: 'Dhubri', division: 'Lower Assam', population: 1949258, areaSqKm: 2838, centerLat: 26.0200, centerLng: 89.9800, highways: ['NH-17', 'NH-127B'] },
  { id: 'dhemaji', name: 'Dhemaji', headquarters: 'Dhemaji', division: 'North Assam', population: 686133, areaSqKm: 3237, centerLat: 27.4800, centerLng: 94.5800, highways: ['NH-15', 'NH-515'] },
  { id: 'karimganj', name: 'Karimganj', headquarters: 'Karimganj', division: 'Barak Valley', population: 1228686, areaSqKm: 1809, centerLat: 24.8700, centerLng: 92.3500, highways: ['NH-8', 'NH-37'] },
];

export const ASSAM_LOCATIONS: LocationPoint[] = [
  { id: 'LOC_GUWAHATI', name: 'Guwahati (Dispur Capital Hub)', district: 'Kamrup Metropolitan', lat: 26.1445, lng: 91.7362, elevation: 55, type: 'HUB', riverProximityKm: 1.2, isFloodProne: false },
  { id: 'LOC_TEZPUR', name: 'Tezpur (Mission Chariali Base)', district: 'Sonitpur', lat: 26.6528, lng: 92.7926, elevation: 48, type: 'CITY', riverProximityKm: 2.1, isFloodProne: false },
  { id: 'LOC_NAGAON', name: 'Nagaon (Central Logistics Junction)', district: 'Nagaon', lat: 26.3452, lng: 92.6840, elevation: 62, type: 'HUB', riverProximityKm: 8.5, isFloodProne: true },
  { id: 'LOC_JORHAT', name: 'Jorhat (Rowriah Airbase Logistics)', district: 'Jorhat', lat: 26.7509, lng: 94.2037, elevation: 116, type: 'CITY', riverProximityKm: 12.0, isFloodProne: false },
  { id: 'LOC_DIBRUGARH', name: 'Dibrugarh (Brahmaputra Port Hub)', district: 'Dibrugarh', lat: 27.4728, lng: 94.9120, elevation: 108, type: 'CITY', riverProximityKm: 0.8, isFloodProne: true },
  { id: 'LOC_SILCHAR', name: 'Silchar (Barak Central Depot)', district: 'Cachar', lat: 24.8333, lng: 92.7789, elevation: 22, type: 'HUB', riverProximityKm: 1.5, isFloodProne: true },
  { id: 'LOC_HAFLONG', name: 'Haflong (Dima Hill Pass Station)', district: 'Dima Hasao', lat: 25.1764, lng: 93.0169, elevation: 680, type: 'WAYPOINT', isLandslideProne: true },
  { id: 'LOC_DIPHU', name: 'Diphu (Karbi Logistics Post)', district: 'Karbi Anglong', lat: 25.8454, lng: 93.4323, elevation: 186, type: 'CITY', isLandslideProne: false },
  { id: 'LOC_BONGAIGAON', name: 'Bongaigaon (Refinery Transshipment)', district: 'Bongaigaon', lat: 26.4789, lng: 90.5653, elevation: 54, type: 'HUB', riverProximityKm: 14.2, isFloodProne: false },
  { id: 'LOC_NORTH_LAKHIMPUR', name: 'North Lakhimpur (Subansiri Post)', district: 'Lakhimpur', lat: 27.2359, lng: 94.1037, elevation: 101, type: 'CITY', riverProximityKm: 4.8, isFloodProne: true },
  { id: 'LOC_TINSUKIA', name: 'Tinsukia (Upper Assam Railhead)', district: 'Tinsukia', lat: 27.4922, lng: 95.3468, elevation: 125, type: 'HUB', riverProximityKm: 18.0, isFloodProne: false },
  { id: 'LOC_SIVASAGAR', name: 'Sivasagar (Historic Hub)', district: 'Sivasagar', lat: 26.9826, lng: 94.6425, elevation: 95, type: 'CITY', riverProximityKm: 9.2, isFloodProne: false },
  { id: 'LOC_GOLAGHAT', name: 'Golaghat (Kaziranga East Gateway)', district: 'Golaghat', lat: 26.5167, lng: 93.9667, elevation: 95, type: 'CITY', riverProximityKm: 15.0, isFloodProne: false },
  { id: 'LOC_KAZIRANGA', name: 'Kaziranga (Kohora Animal Corridor)', district: 'Golaghat', lat: 26.5833, lng: 93.3667, elevation: 65, type: 'CHECKPOINT', riverProximityKm: 3.5, isFloodProne: true },
  { id: 'LOC_KALIABOR', name: 'Kaliabor (Kolia Bhomora Bridge South)', district: 'Nagaon', lat: 26.5812, lng: 92.9814, elevation: 58, type: 'BRIDGE', riverProximityKm: 0.3, isFloodProne: false },
  { id: 'LOC_MANGALDAI', name: 'Mangaldai (NH-15 North Corridor)', district: 'Darrang', lat: 26.4358, lng: 92.0353, elevation: 53, type: 'CITY', riverProximityKm: 6.0, isFloodProne: false },
  { id: 'LOC_KHARUPETIA', name: 'Kharupetia (Agricultural Depot)', district: 'Darrang', lat: 26.5122, lng: 92.1388, elevation: 52, type: 'WAYPOINT', riverProximityKm: 4.5, isFloodProne: false },
  { id: 'LOC_ORANG', name: 'Orang (National Park Bypass)', district: 'Darrang', lat: 26.5678, lng: 92.3556, elevation: 50, type: 'CHECKPOINT', riverProximityKm: 5.2, isFloodProne: false },
  { id: 'LOC_JAGIROAD', name: 'Jagiroad (NH-27 Industrial Hub)', district: 'Morigaon', lat: 26.1264, lng: 92.2158, elevation: 56, type: 'WAYPOINT', riverProximityKm: 9.0, isFloodProne: false },
  { id: 'LOC_SONAPUR', name: 'Sonapur (Kamrup Valley Gateway)', district: 'Kamrup Metropolitan', lat: 26.1158, lng: 91.9782, elevation: 64, type: 'CHECKPOINT', riverProximityKm: 7.0, isLandslideProne: true },
];

export const ASSAM_RIVER_HAZARDS = [
  { name: 'Brahmaputra Kaliabor Reach', lat: 26.602, lng: 92.855, severity: 'HIGH', dangerLevelM: 105.7, currentGaugeM: 104.9 },
  { name: 'Kopili River Flood Zone (Kampur)', lat: 26.155, lng: 92.788, severity: 'MODERATE', dangerLevelM: 61.2, currentGaugeM: 60.1 },
  { name: 'Jiadhal River Flash Flood Zone (Dhemaji)', lat: 27.520, lng: 94.610, severity: 'HIGH', dangerLevelM: 108.5, currentGaugeM: 107.8 },
  { name: 'Barak River Annapurna Ghat (Silchar)', lat: 24.835, lng: 92.795, severity: 'MODERATE', dangerLevelM: 19.83, currentGaugeM: 18.9 },
  { name: 'Subansiri Confluence (Lakhimpur)', lat: 27.180, lng: 94.250, severity: 'LOW', dangerLevelM: 88.5, currentGaugeM: 86.4 },
];

export const ASSAM_LANDSLIDE_ZONES = [
  { name: 'Sonapur-Khetri Cliff Segment (NH-27)', lat: 26.112, lng: 91.995, riskFactor: 0.78, elevationChangeM: 210 },
  { name: 'Jatinga Valley Fracture Zone (Dima Hasao)', lat: 25.120, lng: 92.980, riskFactor: 0.92, elevationChangeM: 540 },
  { name: 'Borghat-Samaguri Hill Escarpment', lat: 26.410, lng: 92.830, riskFactor: 0.65, elevationChangeM: 140 },
  { name: 'Bhairabi-Silchar Ghat Pass', lat: 24.480, lng: 92.650, riskFactor: 0.71, elevationChangeM: 380 },
];
