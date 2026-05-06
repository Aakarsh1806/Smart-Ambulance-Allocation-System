import { useMemo, useCallback } from 'react';
import {
  GRAPH_DATA,
  JUNCTIONS,
  HOSPITALS,
  AMBULANCES,
  EDGES,
} from '../data/graphData';
import type { Node, Hospital, Ambulance, Edge } from '../types';

// ─── Haversine helper ─────────────────────────────────────────────────────────

function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return distance;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Provides access to the static city graph: all nodes (junctions + hospitals +
 * ambulances), edges, and convenience look-ups.
 */
export function useGraph() {
  /** All nodes from junctions, hospitals, and ambulances combined */
  const nodes = useMemo<(Node | Hospital | Ambulance)[]>(
    () => [...JUNCTIONS, ...HOSPITALS, ...AMBULANCES],
    [],
  );

  /** All edges */
  const edges: Edge[] = EDGES;

  /** Look up any node by its id */
  const getNodeById = useCallback(
    (id: string): Node | Hospital | Ambulance | undefined => {
      return nodes.find((n) => n.id === id);
    },
    [nodes],
  );

  /**
   * Find the closest *junction* node to an arbitrary lat/lng
   * using the Haversine formula.
   */
  const getNearestJunction = useCallback(
    (lat: number, lng: number): Node => {
      let bestNode: Node = JUNCTIONS[0];
      let bestDistance = Infinity;

      for (const junction of JUNCTIONS) {
        const d = haversineDistance(lat, lng, junction.lat, junction.lng);
        if (d < bestDistance) {
          bestDistance = d;
          bestNode = junction;
        }
      }

      return bestNode;
    },
    [],
  );

  return {
    graphData: GRAPH_DATA,
    nodes,
    edges,
    getNodeById,
    getNearestJunction,
  };
}
