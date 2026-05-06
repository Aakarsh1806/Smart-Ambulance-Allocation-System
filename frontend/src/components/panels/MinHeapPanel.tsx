import React, { useRef, useEffect, useMemo, useState } from 'react';
import { useAppStore } from '../../store/appStore';
import type { HeapEntry } from '../../types';

// ─── Theme ────────────────────────────────────────────────────────────────────
const PRIORITY_CONFIG = {
  critical: { bg: '#fef2f2', border: '#fca5a5', badge: '#E24B4A', label: 'CRIT', score: 1 },
  moderate: { bg: '#fffbeb', border: '#fcd34d', badge: '#EF9F27', label: 'MOD',  score: 2 },
  low:      { bg: '#f0fdf4', border: '#86efac', badge: '#6ab04c', label: 'LOW',  score: 3 },
} as const;

type PriorityKey = keyof typeof PRIORITY_CONFIG;

const FONT = "'JetBrains Mono', 'Fira Code', monospace";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function timeAgo(iso: string | undefined): string {
  if (!iso) return '—';
  const secs = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (secs < 60)   return `${secs}s ago`;
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
  return `${Math.floor(secs / 3600)}h ago`;
}

function getPriorityCfg(priority: string | undefined) {
  const key = (priority ?? 'low').toLowerCase() as PriorityKey;
  return PRIORITY_CONFIG[key] ?? PRIORITY_CONFIG.low;
}

function getIncidentLabel(entry: HeapEntry): string {
  const inc = entry.incident;
  if (!inc) return `SCORE-${entry.score}`;
  const loc = (inc as any).location ?? (inc as any).location_name;
  if (loc) return loc;
  if (inc.id) return `INC-${inc.id.slice(-4).toUpperCase()}`;
  return `SCORE-${entry.score}`;
}

function heapLayout(index: number, total: number, svgW: number, svgH: number) {
  const level = Math.floor(Math.log2(index + 1));
  const maxLevel = Math.floor(Math.log2(Math.max(total, 1)));
  const posInLevel = index - (Math.pow(2, level) - 1);
  const nodesInLevel = Math.pow(2, level);
  const padding = svgW / (nodesInLevel + 1);
  const x = padding * (posInLevel + 1);
  const vertPad = 56;
  const y = maxLevel === 0
    ? svgH / 2
    : vertPad + (level / Math.max(maxLevel, 1)) * (svgH - vertPad * 2);
  return { x, y, level };
}

// ─── SVG Node ─────────────────────────────────────────────────────────────────
interface HeapNodeProps {
  entry: HeapEntry;
  x: number;
  y: number;
  isRoot: boolean;
  animClass: string;
}

const NODE_R = 22;

const HeapNode: React.FC<HeapNodeProps> = ({ entry, x, y, isRoot, animClass }) => {
  // SAFE: never access entry.incident directly without null check
  const cfg = getPriorityCfg(entry.incident?.priority);
  const label = getIncidentLabel(entry);
  const shortLoc = label.length > 10 ? label.slice(0, 9) + '…' : label;

  return (
    <g
      className={animClass}
      style={{ transition: 'transform 0.4s cubic-bezier(0.4,0,0.2,1)', transformOrigin: `${x}px ${y}px` }}
    >
      {isRoot && (
        <circle cx={x} cy={y} r={NODE_R + 6} fill="none" stroke={cfg.badge} strokeWidth="1" strokeOpacity="0.25" />
      )}
      <circle
        cx={x} cy={y} r={NODE_R}
        fill={cfg.bg}
        stroke={cfg.border}
        strokeWidth={isRoot ? 1.5 : 1}
      />
      <text x={x} y={y - 7} textAnchor="middle" dominantBaseline="middle"
        fontSize="9" fontFamily={FONT} fill={cfg.badge} fontWeight="700">
        {cfg.label}
      </text>
      <text x={x} y={y + 6} textAnchor="middle" dominantBaseline="middle"
        fontSize="7.5" fontFamily={FONT} fill="#666666">
        {shortLoc}
      </text>
      <text x={x} y={y + 16} textAnchor="middle" dominantBaseline="middle"
        fontSize="7" fontFamily={FONT} fill="#999999">
        #{entry.score}
      </text>
    </g>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const MinHeapPanel: React.FC = () => {
  const heapEntries = useAppStore((s) => s.heapEntries);
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 15_000);
    return () => clearInterval(id);
  }, []);

  const prevCountRef = useRef(heapEntries.length);
  const [newIdx, setNewIdx] = useState<number | null>(null);

  useEffect(() => {
    const prev = prevCountRef.current;
    const curr = heapEntries.length;
    if (curr > prev) {
      setNewIdx(curr - 1);
      setTimeout(() => setNewIdx(null), 600);
    }
    prevCountRef.current = curr;
  }, [heapEntries.length]);

  // SAFE: only render entries that have a valid incident object
  const safeEntries = useMemo(
    () => heapEntries.filter((e) => e && e.incident && typeof e.incident === 'object'),
    [heapEntries]
  );

  const count = safeEntries.length;

  const maxLevel = count === 0 ? 0 : Math.floor(Math.log2(count));
  const svgH = Math.max(120, (maxLevel + 1) * 80 + 40);
  const svgW = 320;

  const nodePositions = useMemo(() => {
    return safeEntries.map((_, i) => heapLayout(i, count, svgW, svgH));
  }, [safeEntries, count, svgW, svgH]);

  const edges = useMemo(() => {
    const result: { x1: number; y1: number; x2: number; y2: number }[] = [];
    for (let i = 0; i < count; i++) {
      const left  = 2 * i + 1;
      const right = 2 * i + 2;
      const parent = nodePositions[i];
      if (left < count)  result.push({ x1: parent.x, y1: parent.y, x2: nodePositions[left].x,  y2: nodePositions[left].y  });
      if (right < count) result.push({ x1: parent.x, y1: parent.y, x2: nodePositions[right].x, y2: nodePositions[right].y });
    }
    return result;
  }, [nodePositions, count]);

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      background: '#ffffff', border: '1px solid #e0e0e0',
      borderRadius: 8, overflow: 'hidden', fontFamily: FONT,
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '8px 12px', background: '#f8f8f8', borderBottom: '1px solid #e0e0e0',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="7"  cy="2.5" r="1.8" fill="#EF9F27"/>
            <circle cx="3"  cy="7.5" r="1.8" fill="#E24B4A"/>
            <circle cx="11" cy="7.5" r="1.8" fill="#EF9F27" fillOpacity="0.6"/>
            <line x1="7" y1="4.3" x2="3"  y2="5.7" stroke="#cccccc" strokeWidth="1"/>
            <line x1="7" y1="4.3" x2="11" y2="5.7" stroke="#cccccc" strokeWidth="1"/>
          </svg>
          <span style={{ fontSize: 11, color: '#666666', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Min-Heap Queue
          </span>
        </div>
        <div style={{
          fontSize: 10, fontWeight: 700,
          color: count > 0 ? '#EF9F27' : '#999999',
          background: count > 0 ? 'rgba(239,159,39,0.1)' : '#f4f4f4',
          border: `1px solid ${count > 0 ? 'rgba(239,159,39,0.25)' : '#e0e0e0'}`,
          borderRadius: 4, padding: '2px 7px',
        }}>
          Queue: {count}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 8, padding: '6px 12px', borderBottom: '1px solid #e0e0e0' }}>
        {Object.entries(PRIORITY_CONFIG).map(([key, cfg]) => (
          <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: cfg.badge }} />
            <span style={{ fontSize: 9, color: '#999999', textTransform: 'uppercase' }}>
              {cfg.label}={cfg.score}
            </span>
          </div>
        ))}
        <span style={{ fontSize: 9, color: '#999999', marginLeft: 'auto' }}>lower = higher priority</span>
      </div>

      {/* Tree SVG */}
      <div style={{ overflowY: 'auto', maxHeight: 340 }}>
        {count === 0 ? (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', padding: '32px 16px', gap: 8,
          }}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="15" stroke="#e0e0e0" strokeWidth="1"/>
              <path d="M10 22 L16 10 L22 22 Z" stroke="#cccccc" strokeWidth="1.2" fill="none"/>
              <line x1="13" y1="18" x2="19" y2="18" stroke="#cccccc" strokeWidth="1"/>
            </svg>
            <span style={{ fontSize: 11, color: '#999999' }}>No pending incidents</span>
            <span style={{ fontSize: 9, color: '#bbbbbb' }}>Queue is empty</span>
          </div>
        ) : (
          <svg width="100%" viewBox={`0 0 ${svgW} ${svgH}`} style={{ display: 'block', padding: '8px 0' }}>
            {edges.map((e, i) => (
              <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
                stroke="#e0e0e0" strokeWidth="1" strokeDasharray="3 2"/>
            ))}
            {safeEntries.map((entry, i) => {
              const pos = nodePositions[i];
              const animClass = i === newIdx ? 'heap-node-new' : '';
              // SAFE key: use incident.id if present, else fallback to index
              const key = entry.incident?.id ?? `heap-${i}`;
              return (
                <HeapNode
                  key={key}
                  entry={entry}
                  x={pos.x}
                  y={pos.y}
                  isRoot={i === 0}
                  animClass={animClass}
                />
              );
            })}
          </svg>
        )}
      </div>

      {/* Flat list */}
      {count > 0 && (
        <div style={{ borderTop: '1px solid #e0e0e0' }}>
          <div style={{ padding: '5px 12px 3px', fontSize: 9, color: '#999999', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Linear view (heap order)
          </div>
          <div style={{ maxHeight: 140, overflowY: 'auto' }}>
            {safeEntries.map((entry, i) => {
              const cfg = getPriorityCfg(entry.incident?.priority);
              const label = getIncidentLabel(entry);
              const createdAt = (entry.incident as any)?.created_at ?? (entry.incident as any)?.createdAt;
              return (
                <div
                  key={entry.incident?.id ?? i}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '5px 12px', borderBottom: '1px solid #f0f0f0',
                    background: i === 0 ? 'rgba(239,159,39,0.04)' : 'transparent',
                  }}
                >
                  <span style={{ fontSize: 9, color: '#999999', width: 14, flexShrink: 0 }}>{i}</span>
                  <span style={{
                    fontSize: 8, fontWeight: 700, color: cfg.badge,
                    background: cfg.bg, border: `1px solid ${cfg.border}`,
                    borderRadius: 3, padding: '1px 4px', flexShrink: 0,
                  }}>
                    {cfg.label}
                  </span>
                  <span style={{ fontSize: 10, color: '#1a1a1a', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {label}
                  </span>
                  <span style={{ fontSize: 9, color: '#999999', flexShrink: 0 }}>
                    {timeAgo(createdAt)}
                  </span>
                  {i === 0 && (
                    <span style={{ fontSize: 8, color: '#EF9F27', flexShrink: 0 }}>▲ root</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <style>{`
        @keyframes heapNodeIn {
          from { opacity: 0; transform: scale(0.4); }
          to   { opacity: 1; transform: scale(1); }
        }
        .heap-node-new { animation: heapNodeIn 0.35s cubic-bezier(0.34,1.56,0.64,1) forwards; }
      `}</style>
    </div>
  );
};

export default MinHeapPanel;