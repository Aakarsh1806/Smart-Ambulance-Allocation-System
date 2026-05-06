import axios from 'axios';
import type { Incident, Ambulance } from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000',
});

// ─── Response shapes ──────────────────────────────────────────────────────────

export interface MappedDispatch {
  id: string;
  incidentId: string;
  ambulanceId: string;
  path: string[];          // parsed from path_json
  distanceKm: number;
  etaMins: number;
  assignedAt: string;
}

export interface MappedDijkstraStep {
  visitedNode: string;
  currentDistances: Record<string, number>;  // nulls replaced with Infinity
  currentPath: string[];
}

export interface CreateIncidentResponse {
  incident: Incident;
  dispatch: MappedDispatch | null;
  dijkstraSteps: MappedDijkstraStep[];
  heapState: any[];
}

export interface RouteToHospitalResponse {
  nearest: any;
  specialtyNearest: any;
}

// ─── Mappers ──────────────────────────────────────────────────────────────────

function mapDispatch(raw: any): MappedDispatch | null {
  if (!raw) return null;
  return {
    id:          raw.id ?? '',
    incidentId:  raw.incident_id ?? raw.incidentId ?? '',
    ambulanceId: raw.ambulance_id ?? raw.ambulanceId ?? '',
    path:        (() => {
      try {
        if (Array.isArray(raw.path)) return raw.path;
        if (typeof raw.path_json === 'string') return JSON.parse(raw.path_json);
        return [];
      } catch { return []; }
    })(),
    distanceKm:  raw.distance_km ?? raw.distanceKm ?? 0,
    etaMins:     raw.eta_mins ?? raw.etaMins ?? 0,
    assignedAt:  raw.assigned_at ?? raw.assignedAt ?? new Date().toISOString(),
  };
}

function mapDijkstraStep(raw: any): MappedDijkstraStep {
  // Replace null distances with Infinity so DijkstraTable shows ∞
  const distances: Record<string, number> = {};
  for (const [key, val] of Object.entries(raw.current_distances ?? raw.currentDistances ?? {})) {
    distances[key] = val === null || val === undefined ? Infinity : (val as number);
  }
  return {
    visitedNode:      raw.visited_node ?? raw.visitedNode ?? '',
    currentDistances: distances,
    currentPath:      raw.current_path ?? raw.currentPath ?? [],
  };
}

function mapIncident(raw: any): Incident {
  return {
    ...raw,
    createdAt:  raw.created_at ?? raw.createdAt,
    resolvedAt: raw.resolved_at ?? raw.resolvedAt ?? null,
  };
}

// ─── API Functions ────────────────────────────────────────────────────────────

export async function createIncident(
  lat: number,
  lng: number,
  priority: 'critical' | 'moderate' | 'low',
): Promise<CreateIncidentResponse> {
  const { data } = await api.post('/api/incidents', { lat, lng, priority });

  return {
    incident:      mapIncident(data.incident),
    dispatch:      mapDispatch(data.dispatch),
    dijkstraSteps: (data.dijkstra_steps ?? data.dijkstraSteps ?? []).map(mapDijkstraStep),
    heapState:     data.heap_state ?? data.heapState ?? [],
  };
}

export async function getIncidents(): Promise<Incident[]> {
  const { data } = await api.get<any[]>('/api/incidents');
  return data.map(mapIncident);
}

export async function resolveIncident(
  incidentId: string,
  ambulanceId: string,
): Promise<{ ambulance: Ambulance }> {
  const { data } = await api.patch(
    `/api/incidents/${incidentId}/resolve`,
    null,
    { params: { ambulance_id: ambulanceId } },
  );
  return data;
}

export async function routeToHospital(
  ambulanceId: string,
  condition: string,
): Promise<RouteToHospitalResponse> {
  const { data } = await api.post('/api/route-to-hospital', {
    ambulanceId,
    condition,
  });

  return {
    nearest: {
      ...( data.nearest ?? {}),
      distanceKm: data.nearest?.distance_km ?? data.nearest?.distanceKm ?? 0,
      etaMins:    data.nearest?.eta_mins    ?? data.nearest?.etaMins    ?? 0,
    },
    specialtyNearest: {
      ...(data.specialty_nearest ?? data.specialtyNearest ?? {}),
      distanceKm: data.specialty_nearest?.distance_km ?? data.specialty_nearest?.distanceKm ?? 0,
      etaMins:    data.specialty_nearest?.eta_mins    ?? data.specialty_nearest?.etaMins    ?? 0,
    },
  };
}