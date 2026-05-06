import React, {
  useRef,
  useEffect,
  useCallback,
  useState,
  useMemo,
} from 'react';
import { GRAPH_DATA } from '../../data/graphData';
import { useAppStore } from '../../store/appStore';
import type { Node, Hospital, Ambulance, Incident, Edge } from '../../types';

// ─── Coordinate Conversion Constants ─────────────────────────────────────────
const LAT_MIN = 17.23;
const LAT_RNG = 0.34;
const LNG_MIN = 78.31;
const LNG_RNG = 0.31;
const PADDING = 32;

// ─── Visual Constants ─────────────────────────────────────────────────────────
const COLORS = {
  background:      '#ffffff',
  edge:            '#cccccc',
  edgeHighlight:   '#2563eb',
  edgeFinalPath:   '#f97316',
  edgeMST:         '#16a34a',
  junction:        '#888888',
  hospital:        '#dc2626',
  ambulanceFree:   '#2563eb',
  ambulanceBusy:   'rgba(220,38,38,0.8)',
  ambulanceStroke: '#ffffff',
  incident:        '#f97316',
  hover:           '#f97316',
  visitedNode:     '#2563eb',
  currentNode:     '#f97316',
  tooltip: {
    bg:    'rgba(255,255,255,0.96)',
    border:'#e0e0e0',
    text:  '#1a1a1a',
    label: '#666666',
  },
} as const;

type AnyNode = Node | Hospital | Ambulance;

interface TooltipInfo {
  x: number;
  y: number;
  node: AnyNode | Incident;
}

interface Props {
  width?: number;
  height?: number;
  onNodeClick?: (node: AnyNode) => void;
  onCanvasClick?: (lat: number, lng: number) => void;
}

function toCanvas(lat: number, lng: number, w: number, h: number): [number, number] {
  const x = ((lng - LNG_MIN) / LNG_RNG) * (w - PADDING * 2) + PADDING;
  const y = h - PADDING - ((lat - LAT_MIN) / LAT_RNG) * (h - PADDING * 2);
  return [x, y];
}

function fromCanvas(cx: number, cy: number, w: number, h: number): [number, number] {
  const lng = ((cx - PADDING) / (w - PADDING * 2)) * LNG_RNG + LNG_MIN;
  const lat = ((h - PADDING - cy) / (h - PADDING * 2)) * LAT_RNG + LAT_MIN;
  return [lat, lng];
}

function drawHospitalCross(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, size: number, color: string, alpha = 1
) {
  const s = size;
  const t = Math.max(3, s * 0.35);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(x - s, y - t, s * 2, t * 2);
  ctx.fillRect(x - t, y - s, t * 2, s * 2);
  ctx.restore();
}

function drawPulsingCircle(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, r: number, color: string, pulse: number
) {
  const outerR = r + 5 + pulse * 6;
  ctx.save();
  ctx.globalAlpha = 0.25 * (1 - pulse);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, outerR, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTooltip(
  ctx: CanvasRenderingContext2D,
  info: TooltipInfo,
  canvasW: number,
  canvasH: number
) {
  const node = info.node;
  const lines: string[] = [];

  if ('type' in node) {
    lines.push(node.name);
    if (node.type === 'hospital') {
      lines.push(`Specialty: ${(node as Hospital).specialty}`);
    } else if (node.type === 'ambulance') {
      const amb = node as Ambulance;
      lines.push(`ID: ${amb.ambulanceId ?? amb.id}`);
      lines.push(`Status: ${amb.status}`);
    } else {
      lines.push('Junction');
    }
  } else {
    const inc = node as Incident;
    lines.push('Incident');
    lines.push(`Priority: ${inc.priority}`);
    lines.push(`Status: ${inc.status}`);
  }

  const FONT_SIZE = 11;
  const PADDING_T = 8;
  const PADDING_H = 10;
  const LINE_H = 16;
  const W = 160;
  const H = PADDING_T * 2 + lines.length * LINE_H;

  let tx = info.x + 12;
  let ty = info.y - H / 2;
  if (tx + W > canvasW - 8) tx = info.x - W - 12;
  if (ty < 8) ty = 8;
  if (ty + H > canvasH - 8) ty = canvasH - H - 8;

  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = COLORS.tooltip.bg;
  ctx.strokeStyle = COLORS.tooltip.border;
  ctx.lineWidth = 1;
  const r = 5;
  ctx.beginPath();
  ctx.moveTo(tx + r, ty);
  ctx.lineTo(tx + W - r, ty);
  ctx.arcTo(tx + W, ty, tx + W, ty + r, r);
  ctx.lineTo(tx + W, ty + H - r);
  ctx.arcTo(tx + W, ty + H, tx + W - r, ty + H, r);
  ctx.lineTo(tx + r, ty + H);
  ctx.arcTo(tx, ty + H, tx, ty + H - r, r);
  ctx.lineTo(tx, ty + r);
  ctx.arcTo(tx, ty, tx + r, ty, r);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.stroke();

  ctx.font = `600 ${FONT_SIZE}px 'JetBrains Mono', monospace`;
  ctx.fillStyle = COLORS.tooltip.text;
  ctx.fillText(lines[0], tx + PADDING_H, ty + PADDING_T + FONT_SIZE);

  ctx.font = `${FONT_SIZE}px 'JetBrains Mono', monospace`;
  ctx.fillStyle = COLORS.tooltip.label;
  for (let i = 1; i < lines.length; i++) {
    ctx.fillText(lines[i], tx + PADDING_H, ty + PADDING_T + FONT_SIZE + i * LINE_H);
  }
  ctx.restore();
}

// ─── Component ────────────────────────────────────────────────────────────────
const GraphCanvas: React.FC<Props> = ({
  width: propWidth,
  height: propHeight,
  onNodeClick,
  onCanvasClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef   = useRef<HTMLDivElement>(null);
  const animRef   = useRef<number>(0);
  const pulseRef  = useRef<number>(0);

  const [dims, setDims]       = useState({ w: propWidth ?? 900, h: propHeight ?? 600 });
  const [tooltip, setTooltip] = useState<TooltipInfo | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // ── Store ────────────────────────────────────────────────────────────────────
  const algorithmState  = useAppStore((s) => s.algorithmState);
  const mstEdges        = useAppStore((s) => s.mstEdges);
  const showMST         = useAppStore((s) => s.showMST);
  const activeIncident  = useAppStore((s) => s.activeIncident);
  const storeAmbulances = useAppStore((s) => s.ambulances);

  // Normalize ambulances — backend uses current_lat/current_lng
  const normalizedAmbulances: (Ambulance & { lat: number; lng: number })[] = useMemo(() => {
    const source = storeAmbulances.length > 0 ? storeAmbulances : (GRAPH_DATA as any).ambulances ?? [];
    return source.map((a: any) => ({
      ...a,
      id:  a.id ?? a.ambulanceId ?? '',
      lat: typeof a.lat === 'number' ? a.lat : (a.current_lat ?? 0),
      lng: typeof a.lng === 'number' ? a.lng : (a.current_lng ?? 0),
    }));
  }, [storeAmbulances]);

  // ── Responsive resize ────────────────────────────────────────────────────────
  useEffect(() => {
    if (propWidth && propHeight) return;
    const obs = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) {
        setDims({ w: Math.floor(width), h: Math.floor(height) });
      }
    });
    if (wrapRef.current) obs.observe(wrapRef.current);
    return () => obs.disconnect();
  }, [propWidth, propHeight]);

  // ── All nodes for hit testing ────────────────────────────────────────────────
  const allNodes: AnyNode[] = useMemo(
    () => [
      ...(GRAPH_DATA.junctions ?? []),
      ...(GRAPH_DATA.hospitals ?? []),
      ...normalizedAmbulances,
    ],
    [normalizedAmbulances]
  );

  // ── Draw ─────────────────────────────────────────────────────────────────────
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h } = dims;
    if (w === 0 || h === 0) return;

    pulseRef.current = (pulseRef.current + 0.03) % 1;
    const pulse = (Math.sin(pulseRef.current * Math.PI * 2) + 1) / 2;

    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, w, h);

    const algState = algorithmState;
    const finalPathSet = new Set<string>();
    for (let i = 0; i < (algState.finalPath?.length ?? 0) - 1; i++) {
      const a = algState.finalPath[i];
      const b = algState.finalPath[i + 1];
      finalPathSet.add(`${a}-${b}`);
      finalPathSet.add(`${b}-${a}`);
    }

    const exploredSet = new Set(algState.exploredEdges ?? []);
    const visitedSet  = new Set(algState.visitedNodes ?? []);

    const mstSet = new Set<string>();
    if (showMST && Array.isArray(mstEdges)) {
      mstEdges.forEach((e: Edge) => {
        mstSet.add(`${e.source}-${e.target}`);
        mstSet.add(`${e.target}-${e.source}`);
      });
    }

    // ── 1. Base edges ────────────────────────────────────────────────────────
    for (const edge of (GRAPH_DATA.edges ?? [])) {
      const srcNode = allNodes.find((n) => n.id === edge.source)
        ?? (GRAPH_DATA.hospitals ?? []).find((h) => h.id === edge.source);
      const tgtNode = allNodes.find((n) => n.id === edge.target)
        ?? (GRAPH_DATA.hospitals ?? []).find((h) => h.id === edge.target);
      if (!srcNode || !tgtNode) continue;

      const [x1, y1] = toCanvas(srcNode.lat, srcNode.lng, w, h);
      const [x2, y2] = toCanvas(tgtNode.lat, tgtNode.lng, w, h);
      const key = `${edge.source}-${edge.target}`;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);

      if (finalPathSet.has(key)) {
        ctx.strokeStyle = COLORS.edgeFinalPath;
        ctx.lineWidth   = 4;
        ctx.globalAlpha = 1;
      } else if (exploredSet.has(key) || exploredSet.has(`${edge.target}-${edge.source}`)) {
        ctx.strokeStyle = COLORS.edgeHighlight;
        ctx.lineWidth   = 3;
        ctx.globalAlpha = 0.8;
      } else {
        ctx.strokeStyle = COLORS.edge;
        ctx.lineWidth   = 1.5;
        ctx.globalAlpha = 1;
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // ── 2. MST edges ─────────────────────────────────────────────────────────
    if (showMST && Array.isArray(mstEdges)) {
      for (const edge of mstEdges) {
        const srcNode = allNodes.find((n) => n.id === edge.source)
          ?? (GRAPH_DATA.hospitals ?? []).find((h) => h.id === edge.source);
        const tgtNode = allNodes.find((n) => n.id === edge.target)
          ?? (GRAPH_DATA.hospitals ?? []).find((h) => h.id === edge.target);
        if (!srcNode || !tgtNode) continue;

        const [x1, y1] = toCanvas(srcNode.lat, srcNode.lng, w, h);
        const [x2, y2] = toCanvas(tgtNode.lat, tgtNode.lng, w, h);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = COLORS.edgeMST;
        ctx.lineWidth   = 3.5;
        ctx.globalAlpha = 0.85;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    // ── 3. Junctions ─────────────────────────────────────────────────────────
    for (const node of (GRAPH_DATA.junctions ?? [])) {
      const [x, y] = toCanvas(node.lat, node.lng, w, h);
      const isHov  = hoveredId === node.id;
      const isVis  = visitedSet.has(node.id);
      const isCur  = algState.isRunning &&
        algState.steps?.[algState.currentStep]?.visitedNode === node.id;

      ctx.beginPath();
      ctx.arc(x, y, isHov ? 7 : 5, 0, Math.PI * 2);
      ctx.fillStyle   = isCur ? COLORS.currentNode : isVis ? COLORS.visitedNode : isHov ? COLORS.hover : COLORS.junction;
      ctx.globalAlpha = isHov ? 1 : 0.8;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // ── 4. Ambulances ─────────────────────────────────────────────────────────
    for (const amb of normalizedAmbulances) {
      if (!amb.lat || !amb.lng) continue;
      const [x, y] = toCanvas(amb.lat, amb.lng, w, h);
      const isBusy  = amb.status === 'busy';
      const isHov   = hoveredId === amb.id;
      const r = isHov ? 10 : 8;

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle   = isBusy ? COLORS.ambulanceBusy : COLORS.ambulanceFree;
      ctx.strokeStyle = COLORS.ambulanceStroke;
      ctx.lineWidth   = 2;
      ctx.fill();
      ctx.stroke();
    }

    // ── 5. Hospitals ──────────────────────────────────────────────────────────
    for (const hosp of (GRAPH_DATA.hospitals ?? [])) {
      const [x, y] = toCanvas(hosp.lat, hosp.lng, w, h);
      const isHov   = hoveredId === hosp.id;
      const size    = isHov ? 14 : 12;

      drawHospitalCross(ctx, x, y, size, isHov ? COLORS.hover : COLORS.hospital);
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }

    // ── 6. Active incident ────────────────────────────────────────────────────
    if (activeIncident) {
      // Safety: backend may return lat/lng directly or nested
      const incLat = (activeIncident as any).lat ?? (activeIncident as any).latitude;
      const incLng = (activeIncident as any).lng ?? (activeIncident as any).longitude;
      if (typeof incLat === 'number' && typeof incLng === 'number') {
        const [x, y] = toCanvas(incLat, incLng, w, h);
        drawPulsingCircle(ctx, x, y, 12, COLORS.incident, pulse);
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth   = 1;
        ctx.globalAlpha = 0.6;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    // ── 7. Tooltip ────────────────────────────────────────────────────────────
    if (tooltip) {
      drawTooltip(ctx, tooltip, w, h);
    }
  }, [dims, algorithmState, mstEdges, showMST, activeIncident,
      normalizedAmbulances, allNodes, hoveredId, tooltip]);

  // ── Animation loop ────────────────────────────────────────────────────────
  useEffect(() => {
    const loop = () => {
      draw();
      animRef.current = requestAnimationFrame(loop);
    };
    animRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animRef.current);
  }, [draw]);

  // ── Hit testing ───────────────────────────────────────────────────────────
  const findNearestNode = useCallback(
    (cx: number, cy: number): AnyNode | null => {
      const { w, h } = dims;
      let best: AnyNode | null = null;
      let bestDist = 14;

      for (const node of allNodes) {
        if (!node.lat || !node.lng) continue;
        const [x, y] = toCanvas(node.lat, node.lng, w, h);
        const dist = Math.hypot(cx - x, cy - y);
        if (dist < bestDist) { bestDist = dist; best = node; }
      }
      return best;
    },
    [dims, allNodes]
  );

  // ── Mouse handlers ────────────────────────────────────────────────────────
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current!.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const node = findNearestNode(cx, cy);
      if (node) {
        setHoveredId(node.id);
        setTooltip({ x: cx, y: cy, node });
        canvasRef.current!.style.cursor = 'pointer';
      } else {
        setHoveredId(null);
        setTooltip(null);
        canvasRef.current!.style.cursor = 'crosshair';
      }
    },
    [findNearestNode]
  );

  const handleMouseLeave = useCallback(() => {
    setHoveredId(null);
    setTooltip(null);
  }, []);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current!.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const node = findNearestNode(cx, cy);
      if (node) {
        onNodeClick?.(node);
      } else {
        const [lat, lng] = fromCanvas(cx, cy, dims.w, dims.h);
        onCanvasClick?.(lat, lng);
      }
    },
    [findNearestNode, onNodeClick, onCanvasClick, dims]
  );

  return (
    <div ref={wrapRef} className="relative w-full h-full" style={{ background: COLORS.background }}>
      <canvas
        ref={canvasRef}
        width={dims.w}
        height={dims.h}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        style={{ display: 'block', width: '100%', height: '100%', cursor: 'crosshair' }}
      />

      {/* Legend */}
      <div
        className="absolute bottom-3 left-3 flex flex-col gap-1 pointer-events-none"
        style={{
          background: '#ffffff', border: '1px solid #e0e0e0',
          borderRadius: 6, padding: '8px 10px',
          fontSize: 10, fontFamily: "'JetBrains Mono', monospace",
          color: '#333333', boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        }}
      >
        {[
          { color: COLORS.hospital,      label: 'Hospital',         shape: 'cross' },
          { color: COLORS.ambulanceFree, label: 'Ambulance (free)', shape: 'dot'   },
          { color: COLORS.ambulanceBusy, label: 'Ambulance (busy)', shape: 'dot'   },
          { color: COLORS.incident,      label: 'Incident',         shape: 'dot'   },
          { color: COLORS.junction,      label: 'Junction',         shape: 'dot'   },
        ].map(({ color, label, shape }) => (
          <div key={label} className="flex items-center gap-2">
            <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 14 }}>
              {shape === 'cross' ? (
                <svg width="10" height="10" viewBox="0 0 10 10">
                  <rect x="3" y="0" width="4" height="10" fill={color}/>
                  <rect x="0" y="3" width="10" height="4" fill={color}/>
                </svg>
              ) : (
                <svg width="10" height="10" viewBox="0 0 10 10">
                  <circle cx="5" cy="5" r="5" fill={color}/>
                </svg>
              )}
            </span>
            <span>{label}</span>
          </div>
        ))}
        {showMST && (
          <div className="flex items-center gap-2">
            <span style={{ display: 'inline-flex', alignItems: 'center', width: 14 }}>
              <svg width="14" height="4" viewBox="0 0 14 4">
                <line x1="0" y1="2" x2="14" y2="2" stroke={COLORS.edgeMST} strokeWidth="2"/>
              </svg>
            </span>
            <span>MST edge</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default GraphCanvas;