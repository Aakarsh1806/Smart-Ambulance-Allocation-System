import React, { useEffect, useState, useCallback } from 'react';
import { useAppStore } from '../../store/appStore';
import { resolveIncident } from '../../api/incidents';
import { GRAPH_DATA } from '../../data/graphData';
import type { Node, Hospital } from '../../types';

// ─── Node name lookup ─────────────────────────────────────────────────────────
const NAME_MAP: Record<string, string> = {};
[...GRAPH_DATA.junctions, ...GRAPH_DATA.hospitals].forEach((n: Node | Hospital) => {
  NAME_MAP[n.id] = n.name;
});

// ─── Priority badge config ────────────────────────────────────────────────────
const PRIO_CFG = {
  critical: { color:'#E24B4A', bg:'rgba(226,75,74,0.12)', border:'rgba(226,75,74,0.3)', label:'CRITICAL' },
  moderate: { color:'#EF9F27', bg:'rgba(239,159,39,0.12)', border:'rgba(239,159,39,0.3)', label:'MODERATE' },
  low:      { color:'#5cb85c', bg:'rgba(92,184,92,0.10)',  border:'rgba(92,184,92,0.25)', label:'LOW'      },
} as const;

const FONT = "'JetBrains Mono', monospace";

// ─── Component ────────────────────────────────────────────────────────────────
const DispatchPanel: React.FC = () => {
  const activeDispatch    = useAppStore((s) => s.activeDispatch);
  const activeIncident    = useAppStore((s) => s.activeIncident);
  const setActiveDispatch = useAppStore((s) => s.setActiveDispatch);
  const setActiveIncident = useAppStore((s) => s.setActiveIncident);
  const resetAlgState     = useAppStore((s) => s.resetAlgorithmState);
  const updateAmbStatus   = useAppStore((s) => s.updateAmbulanceStatus);
  const updateIncident    = useAppStore((s) => s.updateIncident);

  const [elapsed,   setElapsed]   = useState(0);
  const [resolving, setResolving] = useState(false);
  const [error,     setError]     = useState<string | null>(null);

  // ── ETA progress timer ────────────────────────────────────────────────────
  useEffect(() => {
    if (!activeDispatch) { setElapsed(0); return; }
    // assignedAt is camelCase now from our mapper
    const assignedAt = (activeDispatch as any).assignedAt ?? (activeDispatch as any).assigned_at;
    const start = new Date(assignedAt).getTime();
    const update = () => setElapsed(Math.floor((Date.now() - start) / 1000));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [activeDispatch]);

  // ── Resolve handler ──────────────────────────────────────────────────────
  const handleResolve = useCallback(async () => {
    if (!activeDispatch || !activeIncident) return;

    // Get ambulanceId — handle both camelCase (mapped) and snake_case (raw)
    const ambulanceId = (activeDispatch as any).ambulanceId ?? (activeDispatch as any).ambulance_id ?? '';

    setResolving(true);
    setError(null);
    try {
      await resolveIncident(activeIncident.id, ambulanceId);
      updateIncident(activeIncident.id, { status: 'resolved' });
      updateAmbStatus(ambulanceId, { status: 'free' });
      setActiveDispatch(null);
      setActiveIncident(null);
      resetAlgState();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to resolve incident.');
    } finally {
      setResolving(false);
    }
  }, [activeDispatch, activeIncident,
      updateIncident, updateAmbStatus, setActiveDispatch, setActiveIncident, resetAlgState]);

  // ── No dispatch ──────────────────────────────────────────────────────────
  if (!activeDispatch) {
    return (
      <div style={{
        background:'#ffffff', border:'1px solid #e0e0e0', borderRadius:8,
        fontFamily: FONT, overflow:'hidden',
      }}>
        <div style={{padding:'9px 13px', borderBottom:'1px solid #e0e0e0',
          display:'flex', alignItems:'center', gap:7}}>
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <rect x="1" y="4" width="11" height="7" rx="1.5" stroke="#cccccc" strokeWidth="1.2"/>
            <path d="M4 4V3a2 2 0 0 1 5 0v1" stroke="#cccccc" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
          <span style={{fontSize:11, color:'#666666', textTransform:'uppercase', letterSpacing:'0.08em'}}>
            Active Dispatch
          </span>
        </div>
        <div style={{display:'flex', flexDirection:'column', alignItems:'center',
          justifyContent:'center', height:90, gap:8}}>
          <div style={{width:8, height:8, borderRadius:'50%', background:'#cccccc'}}/>
          <span style={{fontSize:11, color:'#999999'}}>No active dispatch</span>
        </div>
      </div>
    );
  }

  // ── Derived values ────────────────────────────────────────────────────────
  // Handle both camelCase (mapped) and snake_case (raw) field names safely
  const ambulanceId = (activeDispatch as any).ambulanceId ?? (activeDispatch as any).ambulance_id ?? '—';
  const distanceKm  = (activeDispatch as any).distanceKm  ?? (activeDispatch as any).distance_km  ?? 0;
  const etaMins     = (activeDispatch as any).etaMins     ?? (activeDispatch as any).eta_mins     ?? 0;
  const pathArray: string[] = (() => {
    const p = (activeDispatch as any).path ?? (activeDispatch as any).path_json;
    if (Array.isArray(p)) return p;
    if (typeof p === 'string') { try { return JSON.parse(p); } catch { return []; } }
    return [];
  })();

  const etaSecs   = etaMins * 60;
  const progress  = etaSecs > 0 ? Math.min(100, (elapsed / etaSecs) * 100) : 100;
  const remaining = Math.max(0, etaSecs - elapsed);
  const remMins   = Math.floor(remaining / 60);
  const remSecs   = remaining % 60;
  const isOverdue = etaSecs > 0 && remaining === 0;

  const priority = activeIncident?.priority ?? 'moderate';
  const prioCfg  = PRIO_CFG[priority as keyof typeof PRIO_CFG] ?? PRIO_CFG.moderate;
  const pathNames = pathArray.map((id) => NAME_MAP[id] ?? id);

  return (
    <div style={{
      background:'#ffffff', border:'1px solid #e0e0e0', borderRadius:8,
      fontFamily: FONT, overflow:'hidden',
    }}>
      {/* Header */}
      <div style={{
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'9px 13px', borderBottom:'1px solid #e0e0e0',
        background:'linear-gradient(135deg,#f8f8f8,#ffffff)',
      }}>
        <div style={{display:'flex', alignItems:'center', gap:7}}>
          <span style={{
            width:7, height:7, borderRadius:'50%', display:'inline-block',
            background:'#EF9F27', boxShadow:'0 0 6px #EF9F27',
            animation:'dpPulse 1.2s ease-in-out infinite',
          }}/>
          <span style={{fontSize:11, color:'#666666', textTransform:'uppercase', letterSpacing:'0.08em'}}>
            Active Dispatch
          </span>
        </div>
        <span style={{
          fontSize:8, fontWeight:700, letterSpacing:'0.08em',
          color: prioCfg.color, background: prioCfg.bg,
          border:`1px solid ${prioCfg.border}`, borderRadius:4, padding:'2px 7px',
        }}>
          {prioCfg.label}
        </span>
      </div>

      <div style={{padding:'12px 13px', display:'flex', flexDirection:'column', gap:12}}>
        {/* Key stats */}
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:6}}>
          {[
            { label:'Ambulance', val: ambulanceId,                       color:'#378ADD' },
            { label:'Distance',  val: `${Number(distanceKm).toFixed(1)} km`, color:'#1a1a1a' },
            { label:'ETA',       val: `${Number(etaMins).toFixed(1)} min`,   color:'#1a1a1a' },
          ].map(({ label, val, color }) => (
            <div key={label} style={{
              background:'#f8f8f8', border:'1px solid #e0e0e0',
              borderRadius:6, padding:'7px 9px',
            }}>
              <div style={{fontSize:7.5, color:'#999999', textTransform:'uppercase',
                letterSpacing:'0.07em', marginBottom:3}}>{label}</div>
              <div style={{fontSize:11, fontWeight:700, color,
                whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>{val}</div>
            </div>
          ))}
        </div>

        {/* ETA progress bar */}
        <div>
          <div style={{display:'flex', justifyContent:'space-between', marginBottom:5}}>
            <span style={{fontSize:9, color:'#999999'}}>ETA PROGRESS</span>
            <span style={{
              fontSize:9, fontWeight:700,
              color: isOverdue ? '#E24B4A' : remMins < 2 ? '#EF9F27' : '#5cb85c',
            }}>
              {etaSecs === 0
                ? 'INSTANT'
                : isOverdue
                ? 'OVERDUE'
                : `${remMins}m ${String(remSecs).padStart(2,'0')}s remaining`}
            </span>
          </div>
          <div style={{height:6, background:'#e8e8e8', borderRadius:3, overflow:'hidden'}}>
            <div style={{
              height:'100%', width:`${progress}%`,
              background: isOverdue
                ? '#E24B4A'
                : progress > 80
                ? 'linear-gradient(90deg,#EF9F27,#E24B4A)'
                : 'linear-gradient(90deg,#378ADD,#5cb85c)',
              borderRadius:3, transition:'width 1s linear',
            }}/>
          </div>
          <div style={{display:'flex', justifyContent:'space-between', marginTop:3}}>
            <span style={{fontSize:7.5, color:'#bbbbbb'}}>Dispatched</span>
            <span style={{fontSize:7.5, color:'#bbbbbb'}}>{progress.toFixed(0)}%</span>
            <span style={{fontSize:7.5, color:'#bbbbbb'}}>Arrived</span>
          </div>
        </div>

        {/* Route path */}
        {pathNames.length > 0 && (
          <div>
            <div style={{fontSize:9, color:'#999999', textTransform:'uppercase',
              letterSpacing:'0.07em', marginBottom:7}}>
              Route — {pathNames.length} stops
            </div>
            <div style={{
              background:'#f8f8f8', border:'1px solid #e0e0e0', borderRadius:6,
              padding:'8px 10px', maxHeight:90, overflowY:'auto',
            }}>
              <div style={{display:'flex', flexWrap:'wrap', alignItems:'center', gap:3}}>
                {pathNames.map((name, i) => (
                  <React.Fragment key={i}>
                    <span style={{
                      fontSize:9,
                      color: i === 0 || i === pathNames.length - 1 ? '#378ADD' : '#999999',
                      fontWeight: i === 0 || i === pathNames.length - 1 ? 700 : 400,
                      background: i === 0
                        ? 'rgba(55,138,221,0.1)'
                        : i === pathNames.length - 1
                        ? 'rgba(92,184,92,0.1)'
                        : 'transparent',
                      border: i === 0
                        ? '1px solid rgba(55,138,221,0.2)'
                        : i === pathNames.length - 1
                        ? '1px solid rgba(92,184,92,0.2)'
                        : 'none',
                      borderRadius:3,
                      padding: i === 0 || i === pathNames.length - 1 ? '1px 5px' : '0',
                      whiteSpace:'nowrap',
                    }}>
                      {name}
                    </span>
                    {i < pathNames.length - 1 && (
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                        <path d="M1 4h8M6 1l3 3-3 3" stroke="#cccccc" strokeWidth="1.2"
                          strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{
            background:'rgba(226,75,74,0.08)', border:'1px solid rgba(226,75,74,0.2)',
            borderRadius:5, padding:'6px 10px', fontSize:10, color:'#E24B4A',
            display:'flex', alignItems:'center', gap:6,
          }}>
            <span>⚠</span><span>{error}</span>
          </div>
        )}

        {/* Resolve button */}
        <button
          onClick={handleResolve}
          disabled={resolving}
          style={{
            width:'100%', padding:'9px', borderRadius:6,
            cursor: resolving ? 'wait' : 'pointer',
            background: resolving ? '#f0f0f0' : 'rgba(92,184,92,0.10)',
            border:`1.5px solid ${resolving ? '#cccccc' : '#5cb85c'}`,
            fontSize:11, fontFamily: FONT,
            color: resolving ? '#999999' : '#5cb85c', fontWeight:700,
            letterSpacing:'0.06em', transition:'all 0.2s',
            display:'flex', alignItems:'center', justifyContent:'center', gap:7,
          }}
          onMouseEnter={e => !resolving && (e.currentTarget.style.background='rgba(92,184,92,0.18)')}
          onMouseLeave={e => !resolving && (e.currentTarget.style.background='rgba(92,184,92,0.10)')}
        >
          {resolving ? 'Resolving…' : '✓ Resolve Incident'}
        </button>
      </div>

      <style>{`
        @keyframes dpPulse { 0%,100%{opacity:1} 50%{opacity:0.35} }
      `}</style>
    </div>
  );
};

export default DispatchPanel;