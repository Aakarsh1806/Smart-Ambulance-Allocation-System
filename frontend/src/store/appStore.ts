import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type {
  Hospital,
  Ambulance,
  Incident,
  Dispatch,
  AlgorithmState,
  HeapEntry,
  Edge,
  Node,
} from '../types';

// ─── Default Algorithm State ─────────────────────────────────────────────────
const DEFAULT_ALGORITHM_STATE: AlgorithmState = {
  isRunning: false,
  speed: 'normal',
  currentStep: 0,
  steps: [],
  visitedNodes: [],
  finalPath: [],
  exploredEdges: [],
};

// ─── Store Shape ──────────────────────────────────────────────────────────────
export interface AppState {
  hospitals: Hospital[];
  ambulances: Ambulance[];
  incidents: Incident[];

  activeIncident: Incident | null;
  activeDispatch: Dispatch | null;
  selectedNode: Node | Hospital | Ambulance | null;

  algorithmState: AlgorithmState;
  heapEntries: HeapEntry[];

  mstEdges: Edge[];
  showMST: boolean;

  connectionStatus: 'connected' | 'disconnected';

  setHospitals: (hospitals: Hospital[]) => void;
  setAmbulances: (ambulances: Ambulance[]) => void;
  addIncident: (incident: Incident) => void;
  setIncidents: (incidents: Incident[]) => void;
  updateIncident: (id: string, patch: Partial<Incident>) => void;
  setActiveIncident: (incident: Incident | null) => void;
  setActiveDispatch: (dispatch: Dispatch | null) => void;
  updateAlgorithmState: (patch: Partial<AlgorithmState>) => void;
  resetAlgorithmState: () => void;
  setHeapEntries: (entries: any[]) => void;
  pushToHeap: (entry: HeapEntry) => void;
  popFromHeap: () => HeapEntry | undefined;
  toggleMST: () => void;
  setMstEdges: (edges: Edge[]) => void;
  updateAmbulanceStatus: (ambulanceId: string, patch: Partial<Ambulance>) => void;
  setSelectedNode: (node: Node | Hospital | Ambulance | null) => void;
  setConnectionStatus: (status: 'connected' | 'disconnected') => void;
}

// ─── Helper: normalize a raw heap entry from backend ─────────────────────────
// Backend returns: { score: number, incident_id: string }
// Frontend needs:  { score: number, incident: Incident }
// If the entry already has a full incident object, pass it through.
// If it only has incident_id, we can't reconstruct the full object here,
// so we drop it — the heap will show empty until a full entry arrives.
function normalizeHeapEntry(raw: any): HeapEntry | null {
  if (!raw) return null;

  // Already has full incident object
  if (raw.incident && typeof raw.incident === 'object' && raw.incident.id) {
    return { score: raw.score ?? 0, incident: raw.incident } as HeapEntry;
  }

  // Backend format: only has incident_id — can't render without full object, skip
  if (raw.incident_id) {
    return null;
  }

  return null;
}

// ─── Store Implementation ─────────────────────────────────────────────────────
export const useAppStore = create<AppState>()(
  immer((set, get) => ({
    hospitals: [],
    ambulances: [],
    incidents: [],

    activeIncident: null,
    activeDispatch: null,
    selectedNode: null,

    algorithmState: { ...DEFAULT_ALGORITHM_STATE },

    heapEntries: [],

    mstEdges: [],
    showMST: false,

    connectionStatus: 'disconnected',

    setHospitals: (hospitals) =>
      set((state) => { state.hospitals = hospitals; }),

    setAmbulances: (ambulances) =>
      set((state) => { state.ambulances = ambulances; }),

    addIncident: (incident) =>
      set((state) => { state.incidents.push(incident); }),

    setIncidents: (incidents) =>
      set((state) => { state.incidents = incidents; }),

    updateIncident: (id, patch) =>
      set((state) => {
        const idx = state.incidents.findIndex((inc) => inc.id === id);
        if (idx !== -1) Object.assign(state.incidents[idx], patch);
      }),

    setActiveIncident: (incident) =>
      set((state) => { state.activeIncident = incident; }),

    setActiveDispatch: (dispatch) =>
      set((state) => { state.activeDispatch = dispatch; }),

    updateAlgorithmState: (patch) =>
      set((state) => { Object.assign(state.algorithmState, patch); }),

    resetAlgorithmState: () =>
      set((state) => { state.algorithmState = { ...DEFAULT_ALGORITHM_STATE }; }),

    // KEY FIX: normalize and filter raw backend heap entries safely
    setHeapEntries: (rawEntries) =>
      set((state) => {
        if (!Array.isArray(rawEntries)) {
          state.heapEntries = [];
          return;
        }
        const normalized = rawEntries
          .map(normalizeHeapEntry)
          .filter((e): e is HeapEntry => e !== null);
        state.heapEntries = normalized.sort((a, b) => a.score - b.score);
      }),

    pushToHeap: (entry) =>
      set((state) => {
        state.heapEntries.push(entry);
        state.heapEntries.sort((a, b) => a.score - b.score);
      }),

    popFromHeap: () => {
      const entries = get().heapEntries;
      if (entries.length === 0) return undefined;
      const top = entries[0];
      set((state) => { state.heapEntries.shift(); });
      return top;
    },

    toggleMST: () =>
      set((state) => { state.showMST = !state.showMST; }),

    setMstEdges: (edges) =>
      set((state) => { state.mstEdges = edges; }),

    updateAmbulanceStatus: (ambulanceId, patch) =>
      set((state) => {
        const idx = state.ambulances.findIndex(
          (a) => a.ambulanceId === ambulanceId || a.id === ambulanceId
        );
        if (idx !== -1) Object.assign(state.ambulances[idx], patch);
      }),

    setSelectedNode: (node) =>
      set((state) => { state.selectedNode = node; }),

    setConnectionStatus: (status) =>
      set((state) => { state.connectionStatus = status; }),
  }))
);

// ─── Convenience selectors ────────────────────────────────────────────────────
export const selectFreeAmbulances = (state: AppState) =>
  state.ambulances.filter((a) => a.status === 'free');

export const selectBusyAmbulances = (state: AppState) =>
  state.ambulances.filter((a) => a.status === 'busy');

export const selectWaitingIncidents = (state: AppState) =>
  state.incidents.filter((i) => i.status === 'waiting');

export const selectActiveIncidentHeapPosition = (state: AppState) =>
  state.activeIncident
    ? state.heapEntries.findIndex((e) => e.incident?.id === state.activeIncident!.id)
    : -1;