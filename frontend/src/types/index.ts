// ─── Base Node ───────────────────────────────────────────────────────────────
export interface Node {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: 'junction' | 'hospital' | 'ambulance' | 'incident';
}

// ─── Hospital ─────────────────────────────────────────────────────────────────
export type Specialty =
  | 'Cardiac'
  | 'Trauma'
  | 'Neuro'
  | 'General'
  | 'Maternity'
  | 'Paediatric'
  | 'Ophthalmology';

export interface Hospital extends Node {
  type: 'hospital';
  specialty: Specialty;
  capacity?: number;
}

// ─── Ambulance ────────────────────────────────────────────────────────────────
export interface Ambulance extends Node {
  type: 'ambulance';
  status: 'free' | 'busy';
  ambulanceId: string;
}

// ─── Incident ─────────────────────────────────────────────────────────────────
export type Priority = 'critical' | 'moderate' | 'low';
export type IncidentStatus = 'waiting' | 'dispatched' | 'resolved';

export interface Incident {
  id: string;
  lat: number;
  lng: number;
  priority: Priority;
  status: IncidentStatus;
  createdAt: string;         // ISO timestamp
  location?: string;         // human-readable label, optional
}

// ─── Graph Primitives ─────────────────────────────────────────────────────────
export interface Edge {
  source: string;            // node id
  target: string;            // node id
  weight: number;            // distance in km
}

export interface GraphData {
  junctions: Node[];
  hospitals: Hospital[];
  ambulances: Ambulance[];
  edges: Edge[];
}

// ─── Dispatch ─────────────────────────────────────────────────────────────────
export interface Dispatch {
  incidentId: string;
  ambulanceId: string;
  path: string[];            // ordered list of node ids
  distanceKm: number;
  etaMins: number;
  assignedAt: string;        // ISO timestamp
}

// ─── Algorithm Visualisation ─────────────────────────────────────────────────
export interface DijkstraStep {
  visitedNode: string;                        // node id just settled
  currentDistances: Record<string, number>;   // dist map at this step
  currentPath: string[];                      // best path to visitedNode so far
}

export interface HeapEntry {
  incident: Incident;
  score: number;             // priority score used for ordering (lower = higher priority)
}

export type AlgorithmSpeed = 'slow' | 'normal' | 'fast' | 'instant';

export interface AlgorithmState {
  isRunning: boolean;
  speed: AlgorithmSpeed;
  currentStep: number;
  steps: DijkstraStep[];
  visitedNodes: string[];    // node ids already settled
  finalPath: string[];       // final shortest-path node ids
  exploredEdges: string[];   // "sourceId-targetId" strings highlighted during exploration
}

// ─── Analytics ────────────────────────────────────────────────────────────────
export interface AnalyticsSummary {
  avgResponseTime: number;   // minutes
  totalIncidents: number;
  resolvedIncidents: number;
  busyAmbulances: number;
  freeAmbulances: number;
}