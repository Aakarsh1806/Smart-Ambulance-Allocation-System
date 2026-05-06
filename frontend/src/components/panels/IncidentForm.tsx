import React, { useState, useCallback, useMemo } from 'react';
import { useAppStore } from '../../store/appStore';
import { GRAPH_DATA } from '../../data/graphData';
import { createIncident as apiCreateIncident } from '../../api/incidents';
import type { Priority, Incident } from '../../types';

// ─── Haversine for nearest junction ───────────────────────────────────────────
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R  = 6371;
  const dL = ((lat2 - lat1) * Math.PI) / 180;
  const dG = ((lng2 - lng1) * Math.PI) / 180;
  const a  = Math.sin(dL/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dG/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function nearestJunctionName(lat: number, lng: number): string {
  let best = GRAPH_DATA.junctions[0];
  let bestD = Infinity;
  for (const j of GRAPH_DATA.junctions) {
    const d = haversineKm(lat, lng, j.lat, j.lng);
    if (d < bestD) { bestD = d; best = j; }
  }
  return best.name;
}

// ─── Priority config ───────────────────────────────────────────────────────────
const PRIORITY_CFG: Record<Priority, {
  label: string; icon: string;
  activeBg: string; activeBorder: string; activeColor: string;
  inactiveBg: string; inactiveBorder: string; inactiveColor: string;
  score: number;
}> = {
  critical: {
    label:'Critical', icon:'🔴', score:1,
    activeBg:'rgba(226,75,74,0.08)',  activeBorder:'#E24B4A', activeColor:'#dc2626',
    inactiveBg:'#f8f8f8',             inactiveBorder:'#e0e0e0', inactiveColor:'#ccaaaa',
  },
  moderate: {
    label:'Moderate', icon:'🟡', score:2,
    activeBg:'rgba(239,159,39,0.08)', activeBorder:'#EF9F27', activeColor:'#d97706',
    inactiveBg:'#f8f8f8',             inactiveBorder:'#e0e0e0', inactiveColor:'#ccbb99',
  },
  low: {
    label:'Low', icon:'🟢', score:3,
    activeBg:'rgba(92,184,92,0.08)',  activeBorder:'#5cb85c', activeColor:'#16a34a',
    inactiveBg:'#f8f8f8',             inactiveBorder:'#e0e0e0', inactiveColor:'#99cc99',
  },
};

// ─── Props ────────────────────────────────────────────────────────────────────
interface Props {
  lat: number;
  lng: number;
  onSubmit?: () => void;
  onCancel?: () => void;
  onDijkstraSteps?: (steps: any[]) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────
const IncidentForm: React.FC<Props> = ({ lat, lng, onSubmit, onCancel, onDijkstraSteps }) => {
  const addIncident        = useAppStore((s) => s.addIncident);
  const setActiveIncident  = useAppStore((s) => s.setActiveIncident);
  const setActiveDispatch  = useAppStore((s) => s.setActiveDispatch);
  const setHeapEntries     = useAppStore((s) => s.setHeapEntries);


  const defaultLocation = useMemo(
    () => `Area near ${nearestJunctionName(lat, lng)}`,
    [lat, lng]
  );

  const [priority, setPriority] = useState<Priority>('critical');
  const [location, setLocation] = useState(defaultLocation);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  const handleSubmit = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Call the proper API that returns the full response
      const result = await apiCreateIncident(
        lat,
        lng,
        priority,
      );

      // Store incident in global state
      addIncident(result.incident);
      setActiveIncident(result.incident);

      // Store dispatch result
      setActiveDispatch(result.dispatch);

      // Store heap state for visualization
      setHeapEntries(result.heapState);

      // Notify parent about dijkstra steps for visualization
      // The useDijkstra hook will take care of algorithm state updates
      onDijkstraSteps?.(result.dijkstraSteps);
      onSubmit?.();
    } catch (err: unknown) {
      let message = 'Failed to create incident';
      if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [lat, lng, priority, addIncident, setActiveIncident, setActiveDispatch, setHeapEntries, onSubmit, onDijkstraSteps]);

  return (
    <div style={{
      background:'#ffffff', border:'1px solid #e0e0e0', borderRadius:10,
      fontFamily:"'JetBrains Mono',monospace", overflow:'hidden',
      boxShadow:'0 8px 32px rgba(0,0,0,0.15)',
      width:300, maxWidth:'90vw',
    }}>
      {/* ── Header ── */}
      <div style={{
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'11px 14px', borderBottom:'1px solid #e0e0e0',
        background:'linear-gradient(135deg,#faf8f5,#ffffff)',
      }}>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <span style={{fontSize:16,lineHeight:1}}>⚡</span>
          <span style={{fontSize:12,color:'#1a1a1a',fontWeight:700,letterSpacing:'0.05em'}}>
            New Incident
          </span>
        </div>
        {onCancel && (
          <button
            onClick={onCancel}
            style={{
              background:'none',border:'none',cursor:'pointer',
              color:'#999999',fontSize:18,lineHeight:1,padding:'0 2px',
              fontFamily:'monospace',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = '#E24B4A')}
            onMouseLeave={e => (e.currentTarget.style.color = '#999999')}
          >
            ✕
          </button>
        )}
      </div>

      <div style={{padding:'14px 14px 16px',display:'flex',flexDirection:'column',gap:14}}>
        {/* ── Coordinates ── */}
        <div style={{
          background:'#f8f8f8', border:'1px solid #e0e0e0',
          borderRadius:6, padding:'8px 11px', display:'flex', gap:16,
        }}>
          <div>
            <div style={{fontSize:8,color:'#999999',textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:2}}>
              Latitude
            </div>
            <div style={{fontSize:12,color:'#378ADD',fontWeight:700,letterSpacing:'0.03em'}}>
              {lat.toFixed(5)}
            </div>
          </div>
          <div style={{width:1,background:'#e0e0e0'}}/>
          <div>
            <div style={{fontSize:8,color:'#999999',textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:2}}>
              Longitude
            </div>
            <div style={{fontSize:12,color:'#378ADD',fontWeight:700,letterSpacing:'0.03em'}}>
              {lng.toFixed(5)}
            </div>
          </div>
        </div>

        {/* ── Location name ── */}
        <div>
          <label style={{fontSize:9,color:'#999999',textTransform:'uppercase',letterSpacing:'0.07em',
            display:'block',marginBottom:5}}>
            Location label
          </label>
          <input
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder={defaultLocation}
            style={{
              width:'100%', boxSizing:'border-box',
              background:'#f8f8f8', border:'1px solid #e0e0e0',
              borderRadius:6, padding:'7px 10px',
              fontSize:10, fontFamily:"'JetBrains Mono',monospace",
              color:'#1a1a1a', outline:'none',
              transition:'border-color 0.15s',
            }}
            onFocus={e  => (e.target.style.borderColor = '#378ADD')}
            onBlur={e   => (e.target.style.borderColor = '#e0e0e0')}
          />
        </div>

        {/* ── Priority selector ── */}
        <div>
          <label style={{fontSize:9,color:'#999999',textTransform:'uppercase',letterSpacing:'0.07em',
            display:'block',marginBottom:7}}>
            Priority level
          </label>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:6}}>
            {(['critical','moderate','low'] as Priority[]).map((p) => {
              const cfg = PRIORITY_CFG[p];
              const active = priority === p;
              return (
                <button
                  key={p}
                  onClick={() => setPriority(p)}
                  style={{
                    background: active ? cfg.activeBg   : cfg.inactiveBg,
                    border:     `1.5px solid ${active ? cfg.activeBorder : cfg.inactiveBorder}`,
                    borderRadius:6, padding:'8px 4px',
                    cursor:'pointer', display:'flex', flexDirection:'column',
                    alignItems:'center', gap:4, transition:'all 0.15s',
                    outline: active ? `1px solid ${cfg.activeBorder}44` : 'none',
                    outlineOffset:1,
                  }}
                  onMouseEnter={e => !active && (e.currentTarget.style.borderColor = cfg.activeBorder+'80')}
                  onMouseLeave={e => !active && (e.currentTarget.style.borderColor = cfg.inactiveBorder)}
                >
                  <span style={{fontSize:14,lineHeight:1}}>{cfg.icon}</span>
                  <span style={{
                    fontSize:8, fontWeight:700, letterSpacing:'0.06em',
                    color: active ? cfg.activeColor : cfg.inactiveColor,
                    textTransform:'uppercase',
                  }}>
                    {cfg.label}
                  </span>
                  <span style={{
                    fontSize:7, color: active ? cfg.activeBorder : '#cccccc',
                  }}>
                    score={cfg.score}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Error ── */}
        {error && (
          <div style={{
            background:'rgba(226,75,74,0.08)', border:'1px solid rgba(226,75,74,0.25)',
            borderRadius:6, padding:'7px 10px',
            fontSize:10, color:'#E24B4A',
            display:'flex', alignItems:'flex-start', gap:6,
          }}>
            <span style={{flexShrink:0,marginTop:1}}>⚠</span>
            <span style={{lineHeight:1.4}}>{error}</span>
          </div>
        )}

        {/* ── Actions ── */}
        <div style={{display:'flex',gap:8}}>
          {onCancel && (
            <button
              onClick={onCancel}
              disabled={loading}
              style={{
                flex:1, padding:'9px', borderRadius:6, cursor:'pointer',
                background:'#f4f4f4', border:'1px solid #e0e0e0',
                fontSize:11, fontFamily:"'JetBrains Mono',monospace",
                color:'#999999', fontWeight:600, transition:'all 0.15s',
              }}
              onMouseEnter={e => {e.currentTarget.style.borderColor='#cccccc'; e.currentTarget.style.color='#666666';}}
              onMouseLeave={e => {e.currentTarget.style.borderColor='#e0e0e0'; e.currentTarget.style.color='#999999';}}
            >
              Cancel
            </button>
          )}
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              flex:2, padding:'9px', borderRadius:6,
              cursor: loading ? 'wait' : 'pointer',
              background: loading ? '#1c2535' : 'rgba(55,138,221,0.15)',
              border:`1.5px solid ${loading ? '#2a3f5a' : '#378ADD'}`,
              fontSize:11, fontFamily:"'JetBrains Mono',monospace",
              color: loading ? '#4a6a8a' : '#378ADD', fontWeight:700,
              letterSpacing:'0.06em', transition:'all 0.15s',
              display:'flex', alignItems:'center', justifyContent:'center', gap:7,
            }}
            onMouseEnter={e => !loading && (e.currentTarget.style.background='rgba(55,138,221,0.22)')}
            onMouseLeave={e => !loading && (e.currentTarget.style.background='rgba(55,138,221,0.15)')}
          >
            {loading ? (
              <>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                  style={{animation:'spin 0.7s linear infinite'}}>
                  <circle cx="6" cy="6" r="4.5" strokeOpacity="0.2"/>
                  <path d="M6 1.5 A4.5 4.5 0 0 1 10.5 6"/>
                </svg>
                Dispatching…
              </>
            ) : (
              <>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M1.5 10.5 L5.5 6 M5.5 6 L10.5 1.5 M10.5 1.5 L6.5 1.5 M10.5 1.5 L10.5 5.5"
                    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Dispatch
              </>
            )}
          </button>
        </div>
      </div>

      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );
};

export default IncidentForm;