import React, { useMemo } from 'react';
import { useAppStore } from '../../store/appStore';
import { GRAPH_DATA } from '../../data/graphData';
import type { Node, Hospital } from '../../types';

// ─── Build name lookup from graph data ────────────────────────────────────────
const NAME_MAP: Record<string, string> = {};
[...GRAPH_DATA.junctions, ...GRAPH_DATA.hospitals].forEach((n: Node | Hospital) => {
  NAME_MAP[n.id] = n.name;
});

// ─── Row status typing ─────────────────────────────────────────────────────────
type RowStatus = 'settled' | 'in-queue' | 'unvisited';

interface TableRow {
  id:       string;
  name:     string;
  dist:     number;
  prev:     string | null;
  status:   RowStatus;
  isCurrent: boolean;
}

const STATUS_CFG: Record<RowStatus, { label: string; color: string; bg: string; border: string }> = {
  settled:   { label: 'SETTLED',  color: '#5cb85c', bg: 'rgba(92,184,92,0.08)',   border: 'rgba(92,184,92,0.2)'   },
  'in-queue':{ label: 'IN QUEUE', color: '#EF9F27', bg: 'rgba(239,159,39,0.08)',  border: 'rgba(239,159,39,0.2)'  },
  unvisited: { label: 'UNVISITED',color: '#999999', bg: 'transparent',            border: 'transparent'           },
};

const STATUS_SORT: Record<RowStatus, number> = { settled: 0, 'in-queue': 1, unvisited: 2 };

// ─── Component ────────────────────────────────────────────────────────────────
const DijkstraTable: React.FC = () => {
  const algorithmState = useAppStore((s) => s.algorithmState);

  const { isRunning, currentStep, steps, visitedNodes, finalPath } = algorithmState;
  const totalSteps = steps.length;
  const isComplete = !isRunning && finalPath.length > 0;

  // Current step data
  const stepData = steps[currentStep];
  const currentNodeId = stepData?.visitedNode ?? null;
  const distances     = stepData?.currentDistances ?? {};
  const visitedSet    = new Set(visitedNodes);

  // Build rows
  const rows = useMemo((): TableRow[] => {
    const allIds = Object.keys(distances);
    if (allIds.length === 0) return [];

    return allIds
      .map((id): TableRow => {
        const dist = distances[id];
        const isSettled  = visitedSet.has(id);
        const isInQueue  = !isSettled && dist < Infinity;
        const status: RowStatus = isSettled ? 'settled' : isInQueue ? 'in-queue' : 'unvisited';

        // Find previous node (node that set this distance)
        let prev: string | null = null;
        if (stepData?.currentPath) {
          const pathIdx = stepData.currentPath.indexOf(id);
          if (pathIdx > 0) prev = stepData.currentPath[pathIdx - 1];
        }

        return {
          id,
          name:      NAME_MAP[id] ?? id,
          dist,
          prev:      prev ? (NAME_MAP[prev] ?? prev) : null,
          status,
          isCurrent: id === currentNodeId,
        };
      })
      .sort((a, b) => {
        const so = STATUS_SORT[a.status] - STATUS_SORT[b.status];
        if (so !== 0) return so;
        return (a.dist === Infinity ? 1e9 : a.dist) - (b.dist === Infinity ? 1e9 : b.dist);
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, steps, visitedNodes.length]);

  const hasData = rows.length > 0;

  return (
    <div style={{
      background:'#ffffff', border:'1px solid #e0e0e0', borderRadius:8,
      overflow:'hidden', fontFamily:"'JetBrains Mono',monospace",
      display:'flex', flexDirection:'column',
    }}>
      {/* ── Header ── */}
      <div style={{
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'9px 13px', borderBottom:'1px solid #e0e0e0', flexWrap:'wrap', gap:6,
      }}>
        <div style={{display:'flex',alignItems:'center',gap:7}}>
          {/* Graph icon */}
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <circle cx="1.5" cy="11.5" r="1.5" fill="#378ADD"/>
            <circle cx="11.5" cy="1.5"  r="1.5" fill="#378ADD"/>
            <circle cx="6.5"  cy="6.5"  r="1.5" fill="#EF9F27"/>
            <line x1="1.5" y1="11.5" x2="6.5" y2="6.5" stroke="#378ADD40" strokeWidth="1"/>
            <line x1="6.5" y1="6.5" x2="11.5" y2="1.5" stroke="#378ADD40" strokeWidth="1"/>
          </svg>
          <span style={{fontSize:11,color:'#666666',textTransform:'uppercase',letterSpacing:'0.08em'}}>
            Distance Table
          </span>
        </div>

        {/* Status pill */}
        <span style={{
          fontSize:9, fontWeight:700, letterSpacing:'0.07em',
          color:      isComplete ? '#5cb85c' : isRunning ? '#EF9F27' : hasData ? '#378ADD' : '#999999',
          background: isComplete ? 'rgba(92,184,92,0.1)' : isRunning ? 'rgba(239,159,39,0.1)' : hasData ? 'rgba(55,138,221,0.1)' : 'transparent',
          border:`1px solid ${isComplete?'rgba(92,184,92,0.25)':isRunning?'rgba(239,159,39,0.25)':hasData?'rgba(55,138,221,0.25)':'#e0e0e0'}`,
          borderRadius:4, padding:'2px 8px', transition:'all 0.3s',
        }}>
          {isComplete
            ? `PATH FOUND — ${finalPath.length} hops`
            : isRunning
            ? `RUNNING — step ${currentStep + 1}/${totalSteps}`
            : hasData
            ? `PAUSED — step ${currentStep + 1}/${totalSteps}`
            : 'IDLE'}
        </span>
      </div>

      {/* ── Status legend ── */}
      <div style={{
        display:'flex', gap:12, padding:'5px 13px',
        borderBottom:'1px solid #e0e0e0',
      }}>
        {(['settled','in-queue','unvisited'] as RowStatus[]).map((s) => (
          <div key={s} style={{display:'flex',alignItems:'center',gap:4}}>
            <div style={{
              width:6, height:6, borderRadius:'50%',
              background: STATUS_CFG[s].color,
              opacity: s === 'unvisited' ? 0.35 : 1,
            }}/>
            <span style={{fontSize:8,color:'#999999'}}>{STATUS_CFG[s].label}</span>
          </div>
        ))}
      </div>

      {/* ── Table ── */}
      {!hasData ? (
        <div style={{
          display:'flex',alignItems:'center',justifyContent:'center',
          height:80, color:'#999999', fontSize:11,
        }}>
          Awaiting Dijkstra execution…
        </div>
      ) : (
        <div style={{overflowY:'auto', maxHeight:340}}>
          {/* Column headers */}
          <div style={{
            display:'grid',
            gridTemplateColumns:'1fr 72px 1fr 82px',
            padding:'5px 10px',
            borderBottom:'1px solid #e0e0e0',
            position:'sticky', top:0, background:'#f8f8f8', zIndex:1,
          }}>
            {['Node', 'Dist (km)', 'Via', 'Status'].map((h) => (
              <span key={h} style={{fontSize:8,color:'#999999',letterSpacing:'0.07em',textTransform:'uppercase'}}>
                {h}
              </span>
            ))}
          </div>

          {/* Rows */}
          {rows.map((row) => {
            const cfg = STATUS_CFG[row.status];
            const isFinalPath = finalPath.includes(row.id);
            return (
              <div
                key={row.id}
                style={{
                  display:'grid',
                  gridTemplateColumns:'1fr 72px 1fr 82px',
                  padding:'5px 10px',
                  borderBottom:'1px solid #f0f0f0',
                  background: row.isCurrent
                    ? 'rgba(239,159,39,0.07)'
                    : isFinalPath && isComplete
                    ? 'rgba(239,159,39,0.04)'
                    : cfg.bg,
                  borderLeft: row.isCurrent
                    ? '2px solid #EF9F27'
                    : isFinalPath && isComplete
                    ? '2px solid rgba(239,159,39,0.4)'
                    : '2px solid transparent',
                  transition:'background 0.2s, border-color 0.2s',
                  alignItems:'center',
                }}
              >
                {/* Node name */}
                <span style={{
                  fontSize:10,
                  color: row.isCurrent ? '#EF9F27' : row.status==='settled' ? '#1a1a1a' : '#999999',
                  fontWeight: row.isCurrent ? 700 : 400,
                  overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
                  paddingRight:4,
                }}>
                  {row.isCurrent && (
                    <span style={{
                      display:'inline-block',width:5,height:5,borderRadius:'50%',
                      background:'#EF9F27',marginRight:4,
                      animation:'dtPulse 0.8s ease-in-out infinite',
                      verticalAlign:'middle',
                    }}/>
                  )}
                  {row.name}
                </span>

                {/* Distance */}
                <span style={{
                  fontSize:10,
                  color: row.dist === Infinity ? '#cccccc' : row.status==='settled' ? '#5cb85c' : '#EF9F27',
                  fontVariantNumeric:'tabular-nums',
                }}>
                  {row.dist === Infinity ? '∞' : row.dist.toFixed(2)}
                </span>

                {/* Prev node */}
                <span style={{
                  fontSize:9, color:'#999999',
                  overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
                  paddingRight:4,
                }}>
                  {row.prev ?? '—'}
                </span>

                {/* Status badge */}
                <span style={{
                  fontSize:7.5, fontWeight:700, letterSpacing:'0.06em',
                  color: cfg.color,
                  background: cfg.bg,
                  border:`1px solid ${cfg.border}`,
                  borderRadius:3, padding:'2px 5px',
                  display:'inline-block',
                  opacity: row.status==='unvisited' ? 0.5 : 1,
                }}>
                  {cfg.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Footer stats ── */}
      {hasData && (
        <div style={{
          borderTop:'1px solid #e0e0e0',
          padding:'5px 13px',
          display:'flex', gap:12, flexWrap:'wrap',
        }}>
          {[
            { label:'Settled',  val: rows.filter(r=>r.status==='settled').length,   color:'#5cb85c' },
            { label:'In Queue', val: rows.filter(r=>r.status==='in-queue').length,  color:'#EF9F27' },
            { label:'Unvisited',val: rows.filter(r=>r.status==='unvisited').length, color:'#cccccc' },
          ].map(({ label, val, color }) => (
            <span key={label} style={{fontSize:9,color:'#666666'}}>
              {label}: <span style={{color, fontWeight:600}}>{val}</span>
            </span>
          ))}
        </div>
      )}

      <style>{`
        @keyframes dtPulse {
          0%,100% { opacity:1; transform:scale(1); }
          50%      { opacity:0.4; transform:scale(0.6); }
        }
      `}</style>
    </div>
  );
};

export default DijkstraTable;