import React, { useEffect, useRef, useCallback } from 'react';
import { useAppStore } from '../../store/appStore';
import { GRAPH_DATA } from '../../data/graphData';
import type { AlgorithmSpeed } from '../../types';

// ─── Node name lookup map (built once) ───────────────────────────────────────
const NODE_NAME_MAP: Record<string, string> = {};
[...(GRAPH_DATA.junctions ?? []), ...(GRAPH_DATA.hospitals ?? [])].forEach((n: any) => {
  if (n?.id && n?.name) NODE_NAME_MAP[n.id] = n.name;
});

// ─── Speed config ─────────────────────────────────────────────────────────────
const SPEED_MS: Record<AlgorithmSpeed, number> = {
  slow:    800,
  normal:  400,
  fast:    150,
  instant: 0,
};

const SPEED_LABELS: { key: AlgorithmSpeed; label: string }[] = [
  { key: 'slow',    label: 'Slow'    },
  { key: 'normal',  label: 'Normal'  },
  { key: 'fast',    label: 'Fast'    },
  { key: 'instant', label: 'Instant' },
];

// ─── Tiny icon components ─────────────────────────────────────────────────────
const IconPrev = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
    <rect x="1" y="2" width="2.5" height="10" rx="1"/>
    <path d="M12 2 L5 7 L12 12 Z"/>
  </svg>
);
const IconNext = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
    <rect x="10.5" y="2" width="2.5" height="10" rx="1"/>
    <path d="M2 2 L9 7 L2 12 Z"/>
  </svg>
);
const IconPlay = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
    <path d="M3 2 L12 7 L3 12 Z"/>
  </svg>
);
const IconPause = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
    <rect x="2" y="2" width="4" height="10" rx="1"/>
    <rect x="8" y="2" width="4" height="10" rx="1"/>
  </svg>
);
const IconReset = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M2.5 7 A4.5 4.5 0 1 1 5 11.4"/>
    <path d="M2.5 3.5 L2.5 7 L6 7"/>
  </svg>
);

// ─── Control button ───────────────────────────────────────────────────────────
interface CtrlBtnProps {
  onClick: () => void;
  disabled?: boolean;
  title?: string;
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'danger';
}

const CtrlBtn: React.FC<CtrlBtnProps> = ({
  onClick, disabled, title, children, variant = 'default',
}) => {
  const base = `
    flex items-center justify-center gap-1.5 px-3 py-1.5 rounded
    text-xs font-mono font-medium transition-all duration-150 select-none
    disabled:opacity-30 disabled:cursor-not-allowed
  `;
  const variants = {
    default: `bg-[#f8f8f8] text-[#1a1a1a] border border-[#e0e0e0]
      hover:bg-[#f0f0f0] hover:border-[#cccccc] active:bg-[#e8e8e8]`,
    primary: `bg-[#e0f2fe] text-[#0284c7] border border-[#bae6fd]
      hover:bg-[#bae6fd] hover:border-[#7dd3fc] active:bg-[#e0f2fe]`,
    danger:  `bg-[#fef2f2] text-[#ef4444] border border-[#fecaca]
      hover:bg-[#fecaca] hover:border-[#fca5a5] active:bg-[#fef2f2]`,
  };
  return (
    <button onClick={onClick} disabled={disabled} title={title}
      className={`${base} ${variants[variant]}`}>
      {children}
    </button>
  );
};

// ─── Props ────────────────────────────────────────────────────────────────────
interface DijkstraOverlayControls {
  isPlaying: boolean;
  currentStep: number;
  totalSteps: number;
  play: () => void;
  pause: () => void;
  next: () => void;
  prev: () => void;
  reset: () => void;
  speed: AlgorithmSpeed;
  setSpeed: (s: AlgorithmSpeed) => void;
}

interface DijkstraOverlayProps {
  controls?: DijkstraOverlayControls;
  dijkstraSteps?: any[];
}

// ─── Component ────────────────────────────────────────────────────────────────
const DijkstraOverlay: React.FC<DijkstraOverlayProps> = ({ controls, dijkstraSteps }) => {
  const algorithmState = useAppStore((s) => s.algorithmState);
  const updateAlgState = useAppStore((s) => s.updateAlgorithmState);
  const resetAlgState  = useAppStore((s) => s.resetAlgorithmState);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const controlsProvided = !!controls;

  const { isRunning, speed, currentStep, steps } = algorithmState;

  const controlIsRunning   = controlsProvided ? controls!.isPlaying   : isRunning;
  const controlCurrentStep = controlsProvided ? controls!.currentStep : currentStep;
  const controlTotalSteps  = controlsProvided ? controls!.totalSteps  : steps.length;
  const controlSpeed       = controlsProvided ? controls!.speed       : speed;

  const hasSteps    = controlTotalSteps > 0;
  const atStart     = controlCurrentStep <= 0;
  const atEnd       = controlCurrentStep >= controlTotalSteps - 1;
  const currentNode = steps[controlCurrentStep]?.visitedNode ?? null;

  // ── Node label lookup (NO require — uses ESM import at top) ──────────────
  const nodeLabel = currentNode ? (NODE_NAME_MAP[currentNode] ?? currentNode) : '—';

  // ── Auto-play (only when no external controls) ────────────────────────────
  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const advance = useCallback(() => {
    if (controlsProvided) { controls!.next(); return; }
    useAppStore.setState((state) => {
      const next = state.algorithmState.currentStep + 1;
      if (next >= state.algorithmState.steps.length) {
        state.algorithmState.isRunning   = false;
        state.algorithmState.currentStep = state.algorithmState.steps.length - 1;
        return;
      }
      const step = state.algorithmState.steps[next];
      state.algorithmState.currentStep = next;
      if (step && !state.algorithmState.visitedNodes.includes(step.visitedNode)) {
        state.algorithmState.visitedNodes.push(step.visitedNode);
      }
    });
  }, [controlsProvided, controls]);

  useEffect(() => {
    if (controlsProvided) return;
    clearTimer();
    if (!isRunning || !hasSteps) return;
    if (speed === 'instant') {
      useAppStore.setState((state) => {
        const last = state.algorithmState.steps.length - 1;
        state.algorithmState.currentStep  = last;
        state.algorithmState.isRunning    = false;
        state.algorithmState.visitedNodes = state.algorithmState.steps.map((s) => s.visitedNode);
      });
      return;
    }
    intervalRef.current = setInterval(advance, SPEED_MS[speed]);
    return clearTimer;
  }, [controlsProvided, isRunning, speed, hasSteps, advance, clearTimer]);

  // ── Manual controls ───────────────────────────────────────────────────────
  const handlePrev = useCallback(() => {
    if (atStart) return;
    clearTimer();
    if (controlsProvided) { controls!.prev(); return; }
    updateAlgState({ isRunning: false, currentStep: currentStep - 1 });
  }, [atStart, currentStep, clearTimer, updateAlgState, controlsProvided, controls]);

  const handleNext = useCallback(() => {
    if (atEnd) return;
    clearTimer();
    if (controlsProvided) { controls!.next(); return; }
    const next = currentStep + 1;
    const step = steps[next];
    updateAlgState({
      isRunning:    false,
      currentStep:  next,
      visitedNodes: step
        ? [...algorithmState.visitedNodes, step.visitedNode]
        : algorithmState.visitedNodes,
    });
  }, [atEnd, currentStep, steps, algorithmState.visitedNodes,
      clearTimer, updateAlgState, controlsProvided, controls]);

  const handlePlayPause = useCallback(() => {
    if (controlsProvided) {
      controls!.isPlaying ? controls!.pause() : controls!.play();
      return;
    }
    if (isRunning) {
      clearTimer();
      updateAlgState({ isRunning: false });
    } else {
      if (atEnd) updateAlgState({ isRunning: true, currentStep: 0, visitedNodes: [] });
      else       updateAlgState({ isRunning: true });
    }
  }, [controlsProvided, controls, isRunning, atEnd, clearTimer, updateAlgState]);

  const handleReset = useCallback(() => {
    if (controlsProvided) { controls!.reset(); return; }
    clearTimer();
    resetAlgState();
  }, [clearTimer, resetAlgState, controlsProvided, controls]);

  const handleSpeedChange = useCallback((s: AlgorithmSpeed) => {
    if (controlsProvided) { controls!.setSpeed(s); return; }
    clearTimer();
    updateAlgState({ speed: s, isRunning: false });
  }, [clearTimer, updateAlgState, controlsProvided, controls]);

  const progress = hasSteps
    ? (controlCurrentStep / Math.max(controlTotalSteps - 1, 1)) * 100
    : 0;

  return (
    <div className="flex flex-col gap-2 w-full" style={{
      background: '#ffffff', border: '1px solid #e0e0e0',
      borderRadius: 8, padding: '10px 14px',
      fontFamily: "'JetBrains Mono', monospace",
    }}>
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span style={{
            width: 7, height: 7, borderRadius: '50%', display: 'inline-block',
            background: controlIsRunning ? '#EF9F27' : hasSteps ? '#378ADD' : '#cccccc',
            boxShadow: controlIsRunning ? '0 0 6px #EF9F27' : 'none',
            transition: 'all 0.3s',
          }}/>
          <span style={{ fontSize: 11, color: '#666666', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Dijkstra Visualizer
          </span>
        </div>
        <span style={{ fontSize: 11, color: '#999999' }}>
          {hasSteps ? (
            <><span style={{ color: '#1a1a1a' }}>{controlCurrentStep + 1}</span>{' / '}<span>{controlTotalSteps}</span></>
          ) : (
            <span>No steps loaded</span>
          )}
        </span>
      </div>

      {/* Progress bar */}
      <div style={{ height: 2, background: '#f0f0f0', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${progress}%`,
          background: controlIsRunning ? 'linear-gradient(90deg, #378ADD, #EF9F27)' : '#378ADD',
          borderRadius: 2, transition: 'width 0.15s ease',
        }}/>
      </div>

      {/* Currently exploring */}
      <div style={{ fontSize: 11, color: '#999999', display: 'flex', alignItems: 'center', gap: 6 }}>
        <span>Exploring:</span>
        <span style={{ color: currentNode ? '#EF9F27' : '#999999', fontWeight: 600 }}>
          {nodeLabel}
        </span>
        {currentNode && (
          <span style={{ color: '#bbbbbb', fontSize: 10 }}>[{currentNode}]</span>
        )}
      </div>

      {/* Distance info */}
      {steps[controlCurrentStep] && currentNode && (
        <div style={{ fontSize: 10, color: '#666666', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {`dist[${nodeLabel}] = ${
            steps[controlCurrentStep].currentDistances?.[currentNode] === Infinity ||
            steps[controlCurrentStep].currentDistances?.[currentNode] == null
              ? '∞'
              : Number(steps[controlCurrentStep].currentDistances[currentNode]).toFixed(2)
          } km`}
        </div>
      )}

      {/* Playback controls */}
      <div className="flex items-center gap-2 flex-wrap">
        <CtrlBtn onClick={handlePrev} disabled={!hasSteps || atStart} title="Previous step">
          <IconPrev /><span>Prev</span>
        </CtrlBtn>
        <CtrlBtn onClick={handlePlayPause} disabled={!hasSteps} title={controlIsRunning ? 'Pause' : 'Play'} variant="primary">
          {controlIsRunning ? <IconPause /> : <IconPlay />}
          <span>{controlIsRunning ? 'Pause' : 'Play'}</span>
        </CtrlBtn>
        <CtrlBtn onClick={handleNext} disabled={!hasSteps || atEnd} title="Next step">
          <IconNext /><span>Next</span>
        </CtrlBtn>
        <div style={{ flex: 1, minWidth: 8 }}/>
        <CtrlBtn onClick={handleReset} title="Reset" variant="danger">
          <IconReset /><span>Reset</span>
        </CtrlBtn>
      </div>

      {/* Speed selector */}
      <div className="flex items-center gap-2">
        <span style={{ fontSize: 10, color: '#999999', flexShrink: 0 }}>SPEED</span>
        <div className="flex gap-1 flex-1">
          {SPEED_LABELS.map(({ key, label }) => {
            const active = controlSpeed === key;
            return (
              <button key={key} onClick={() => handleSpeedChange(key)} style={{
                flex: 1, fontSize: 10, fontFamily: "'JetBrains Mono', monospace",
                padding: '3px 0', borderRadius: 4,
                border: active ? '1px solid #378ADD' : '1px solid #e0e0e0',
                background: active ? 'rgba(55,138,221,0.12)' : '#f8f8f8',
                color: active ? '#378ADD' : '#999999',
                cursor: 'pointer', transition: 'all 0.15s',
                fontWeight: active ? 700 : 400,
              }}>
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      {hasSteps && (
        <div className="flex gap-4" style={{
          fontSize: 10, color: '#666666',
          borderTop: '1px solid #e0e0e0', paddingTop: 6,
        }}>
          <span>Visited: <span style={{ color: '#378ADD' }}>{algorithmState.visitedNodes.length}</span> nodes</span>
          <span>Path: <span style={{ color: '#EF9F27' }}>
            {algorithmState.finalPath.length > 0 ? `${algorithmState.finalPath.length} hops` : '—'}
          </span></span>
        </div>
      )}
    </div>
  );
};

export default DijkstraOverlay;