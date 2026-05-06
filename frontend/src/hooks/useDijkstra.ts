import { useState, useEffect, useRef, useCallback } from 'react';
import { useAppStore } from '../store/appStore';
import type { AlgorithmSpeed } from '../types';

// ─── Speed → interval mapping ─────────────────────────────────────────────────
const SPEED_MS: Record<AlgorithmSpeed, number> = {
  slow:    800,
  normal:  400,
  fast:    150,
  instant: 0,
};

// ─── Normalize a raw step from backend or already-mapped step ─────────────────
function normalizeStep(raw: any) {
  // Support both snake_case (backend) and camelCase (already mapped)
  const visitedNode   = raw.visited_node   ?? raw.visitedNode   ?? '';
  const currentPath   = raw.current_path   ?? raw.currentPath   ?? [];
  const rawDistances  = raw.current_distances ?? raw.currentDistances ?? {};

  // Replace null/undefined with Infinity so the table shows ∞
  const currentDistances: Record<string, number> = {};
  for (const [k, v] of Object.entries(rawDistances)) {
    currentDistances[k] = (v === null || v === undefined) ? Infinity : (v as number);
  }

  return { visitedNode, currentPath, currentDistances };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useDijkstra(dijkstraSteps: any[]) {
  const [isPlaying,  setIsPlaying]  = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [speed, setSpeed]           = useState<AlgorithmSpeed>('normal');

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const updateAlgorithmState = useAppStore((s) => s.updateAlgorithmState);

  const totalSteps = dijkstraSteps.length;

  // ── Apply step to Zustand ─────────────────────────────────────────────────
  const applyStep = useCallback(
    (stepIdx: number) => {
      if (totalSteps === 0) return;

      const clampedIdx   = Math.min(stepIdx, totalSteps - 1);
      const stepsUpToNow = dijkstraSteps.slice(0, clampedIdx + 1);

      const normalized = stepsUpToNow.map(normalizeStep);

      // Accumulate all visited nodes
      const visitedNodes = normalized.map((s) => s.visitedNode);

      // Build explored edges from each step's currentPath
      const exploredEdges: string[] = [];
      for (const step of normalized) {
        for (let i = 0; i < step.currentPath.length - 1; i++) {
          exploredEdges.push(`${step.currentPath[i]}-${step.currentPath[i + 1]}`);
        }
      }

      const latestStep   = normalized[clampedIdx];
      const isLast       = clampedIdx === totalSteps - 1;
      const finalPath    = isLast ? latestStep.currentPath : [];

      updateAlgorithmState({
        currentStep:      clampedIdx,
        visitedNodes,
        exploredEdges,
        steps:            dijkstraSteps,
        isRunning:        !isLast,
        finalPath,
      });
    },
    [dijkstraSteps, totalSteps, updateAlgorithmState],
  );

  // ── Auto-play interval ────────────────────────────────────────────────────
  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (!isPlaying || totalSteps === 0) return;

    const ms = SPEED_MS[speed];

    if (ms === 0) {
      setCurrentStep(totalSteps - 1);
      applyStep(totalSteps - 1);
      setIsPlaying(false);
      return;
    }

    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => {
        const next = prev + 1;
        if (next >= totalSteps) {
          setIsPlaying(false);
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          applyStep(totalSteps - 1);
          return totalSteps - 1;
        }
        applyStep(next);
        return next;
      });
    }, ms);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPlaying, speed, totalSteps, applyStep]);

  // ── Controls ──────────────────────────────────────────────────────────────
  const play = useCallback(() => {
    if (currentStep >= totalSteps - 1 && totalSteps > 0) {
      setCurrentStep(0);
      applyStep(0);
    }
    setIsPlaying(true);
  }, [currentStep, totalSteps, applyStep]);

  const pause = useCallback(() => setIsPlaying(false), []);

  const next = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep((prev) => {
      const nextIdx = Math.min(prev + 1, totalSteps - 1);
      applyStep(nextIdx);
      return nextIdx;
    });
  }, [totalSteps, applyStep]);

  const prev = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep((prev) => {
      const prevIdx = Math.max(prev - 1, 0);
      applyStep(prevIdx);
      return prevIdx;
    });
  }, [applyStep]);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep(0);
    if (totalSteps > 0) applyStep(0);
  }, [totalSteps, applyStep]);

  return {
    isPlaying, currentStep, totalSteps,
    play, pause, next, prev, reset,
    speed, setSpeed,
  };
}