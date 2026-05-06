import { useState, useCallback } from 'react';
import {
  createIncident as apiCreateIncident,
  resolveIncident as apiResolveIncident,
  routeToHospital as apiRouteToHospital,
} from '../api/incidents';
import type { RouteToHospitalResponse } from '../api/incidents';
import { useAppStore } from '../store/appStore';
import type { DijkstraStep, Priority } from '../types';

/**
 * Orchestrates the full incident lifecycle:
 *   1. Create an incident → receive dispatch + Dijkstra data
 *   2. Resolve an incident → free the ambulance
 *   3. Route an ambulance to the best hospital for a given condition
 */
export function useDispatch() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addIncident = useAppStore((s) => s.addIncident);
  const setActiveIncident = useAppStore((s) => s.setActiveIncident);
  const setActiveDispatch = useAppStore((s) => s.setActiveDispatch);
  const resetAlgorithmState = useAppStore((s) => s.resetAlgorithmState);
  const updateAmbulanceStatus = useAppStore((s) => s.updateAmbulanceStatus);

  // ── Create Incident ─────────────────────────────────────────────────────

  const createIncident = useCallback(
    async (
      lat: number,
      lng: number,
      priority: Priority,
    ): Promise<DijkstraStep[] | null> => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await apiCreateIncident(lat, lng, priority);

        addIncident(result.incident);
        setActiveIncident(result.incident);
        setActiveDispatch(result.dispatch);

        return result.dijkstraSteps;
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Failed to create incident';
        setError(message);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [addIncident, setActiveIncident, setActiveDispatch],
  );

  // ── Resolve Incident ────────────────────────────────────────────────────

  const resolveIncident = useCallback(
    async (id: string): Promise<void> => {
      setIsLoading(true);
      setError(null);
      try {
        const { ambulance } = await apiResolveIncident(id);

        setActiveDispatch(null);
        setActiveIncident(null);
        resetAlgorithmState();

        // Mark the ambulance as free again
        updateAmbulanceStatus(ambulance.id, {
          status: 'free',
        });
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Failed to resolve incident';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [setActiveDispatch, setActiveIncident, resetAlgorithmState, updateAmbulanceStatus],
  );

  // ── Route to Hospital ───────────────────────────────────────────────────

  const routeToHospital = useCallback(
    async (
      ambulanceId: string,
      condition: string,
    ): Promise<RouteToHospitalResponse | null> => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await apiRouteToHospital(ambulanceId, condition);
        return result;
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Failed to find hospital route';
        setError(message);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return {
    createIncident,
    resolveIncident,
    routeToHospital,
    isLoading,
    error,
  };
}
