import React, { useState, useCallback } from 'react';
import axios from 'axios';
import { useAppStore } from '../../store/appStore';
import type { Specialty } from '../../types';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

// ─── Condition / specialty config ─────────────────────────────────────────────
const CONDITIONS: Array<{ key: Specialty; icon: string; color: string; border: string; bg: string }> = [
  { key:'Cardiac',      icon:'🫀', color:'#E24B4A', border:'#7a1f1f', bg:'rgba(226,75,74,0.08)' },
  { key:'Trauma',       icon:'🩹', color:'#EF9F27', border:'#5c4400', bg:'rgba(239,159,39,0.08)' },
  { key:'Neuro',        icon:'🧠', color:'#a78bfa', border:'#4c3a7a', bg:'rgba(167,139,250,0.08)' },
  { key:'Maternity',    icon:'🤱', color:'#f9a8d4', border:'#7a3a5a', bg:'rgba(249,168,212,0.08)' },
  { key:'Paediatric',   icon:'👶', color:'#60d0a0', border:'#1a5a3a', bg:'rgba(96,208,160,0.08)' },
  { key:'General',      icon:'🏥', color:'#9b9b8e', border:'#3a3a34', bg:'rgba(155,155,142,0.06)' },
  { key:'Ophthalmology',icon:'👁',  color:'#38bdf8', border:'#1a4a6a', bg:'rgba(56,189,248,0.08)' },
];

const SPECIALTY_CFG: Record<Specialty, { color: string; bg: string; border: string }> = Object.fromEntries(
  CONDITIONS.map(c => [c.key, { color: c.color, bg: c.bg, border: c.border }])
) as Record<Specialty, { color: string; bg: string; border: string }>;

// ─── API response shapes ──────────────────────────────────────────────────────
interface RouteOption {
  hospital: {
    id:        string;
    name:      string;
    specialty: Specialty;
    lat:       number;
    lng:       number;
  };
  distanceKm: number;
  etaMins:    number;
  path:       string[];
}

interface RouteResponse {
  nearest:           RouteOption;
  nearest_specialty: RouteOption;
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface Props {
  ambulanceId: string;
  condition?:  Specialty;
}

// ─── Hospital option card ─────────────────────────────────────────────────────
interface OptionCardProps {
  label:     string;
  option:    RouteOption;
  onSelect:  () => void;
  selecting: boolean;
  tag:       string;
}

const OptionCard: React.FC<OptionCardProps> = ({ label, option, onSelect, selecting, tag }) => {
  const scfg = SPECIALTY_CFG[option.hospital.specialty];
  return (
    <div style={{
      background:'#f8f8f8', border:'1px solid #e0e0e0', borderRadius:8,
      overflow:'hidden', display:'flex', flexDirection:'column',
      transition:'border-color 0.15s',
    }}
      onMouseEnter={e => (e.currentTarget.style.borderColor='#cccccc')}
      onMouseLeave={e => (e.currentTarget.style.borderColor='#e0e0e0')}
    >
      {/* Card header */}
      <div style={{
        padding:'7px 10px', borderBottom:'1px solid #e0e0e0',
        display:'flex', alignItems:'center', justifyContent:'space-between',
      }}>
        <span style={{fontSize:8.5,color:'#999999',textTransform:'uppercase',letterSpacing:'0.08em',fontWeight:700}}>
          {label}
        </span>
        <span style={{
          fontSize:7.5, fontWeight:700,
          color:'#ffffff', background:scfg.color,
          borderRadius:3, padding:'1.5px 6px', letterSpacing:'0.05em',
        }}>
          {tag}
        </span>
      </div>

      {/* Hospital info */}
      <div style={{padding:'9px 10px',flex:1,display:'flex',flexDirection:'column',gap:6}}>
        {/* Name */}
        <div style={{fontSize:11,color:'#1a1a1a',fontWeight:700,lineHeight:1.3}}>
          {option.hospital.name}
        </div>

        {/* Specialty badge */}
        <span style={{
          alignSelf:'flex-start',
          fontSize:8, fontWeight:600, letterSpacing:'0.06em',
          color:scfg.color, background:scfg.bg,
          border:`1px solid ${scfg.border}`,
          borderRadius:4, padding:'2px 7px',
        }}>
          {option.hospital.specialty}
        </span>

        {/* Stats row */}
        <div style={{display:'flex',gap:10,marginTop:2}}>
          <div>
            <div style={{fontSize:7.5,color:'#999999',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:2}}>
              Distance
            </div>
            <div style={{fontSize:13,color:'#378ADD',fontWeight:700,letterSpacing:'0.02em'}}>
              {option.distanceKm.toFixed(1)}<span style={{fontSize:9,color:'#666666',marginLeft:2}}>km</span>
            </div>
          </div>
          <div style={{width:1,background:'#e0e0e0'}}/>
          <div>
            <div style={{fontSize:7.5,color:'#999999',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:2}}>
              ETA
            </div>
            <div style={{fontSize:13,color:'#EF9F27',fontWeight:700,letterSpacing:'0.02em'}}>
              {option.etaMins}<span style={{fontSize:9,color:'#666666',marginLeft:2}}>min</span>
            </div>
          </div>
        </div>

        {/* Path preview */}
        <div style={{fontSize:8,color:'#999999',lineHeight:1.5}}>
          {option.path.slice(0,3).join(' → ')}
          {option.path.length > 3 && ` → +${option.path.length - 3} more`}
        </div>
      </div>

      {/* Select button */}
      <div style={{padding:'0 10px 10px'}}>
        <button
          onClick={onSelect}
          disabled={selecting}
          style={{
            width:'100%', padding:'7px',borderRadius:5,
            cursor: selecting ? 'wait' : 'pointer',
            background: selecting ? '#f0f0f0' : 'rgba(55,138,221,0.12)',
            border:`1px solid ${selecting ? '#e0e0e0' : '#378ADD'}`,
            fontSize:10, fontFamily:"'JetBrains Mono',monospace",
            color: selecting ? '#999999' : '#378ADD', fontWeight:700,
            letterSpacing:'0.05em', transition:'all 0.15s',
            display:'flex',alignItems:'center',justifyContent:'center',gap:6,
          }}
          onMouseEnter={e => !selecting && (e.currentTarget.style.background='rgba(55,138,221,0.2)')}
          onMouseLeave={e => !selecting && (e.currentTarget.style.background='rgba(55,138,221,0.12)')}
        >
          {selecting ? (
            <>
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                style={{animation:'hrSpin 0.7s linear infinite'}}>
                <circle cx="5" cy="5" r="3.5" strokeOpacity="0.2"/>
                <path d="M5 1.5 A3.5 3.5 0 0 1 8.5 5"/>
              </svg>
              Routing…
            </>
          ) : (
            <>
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M1 9 L4.5 5.5 M4.5 5.5 L9 1 M9 1 L5.8 1 M9 1 L9 4.2"
                  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Select Route
            </>
          )}
        </button>
      </div>
    </div>
  );
};

// ─── Main component ───────────────────────────────────────────────────────────
const HospitalRouting: React.FC<Props> = ({ ambulanceId, condition: initCondition }) => {
  const setActiveDispatch  = useAppStore((s) => s.setActiveDispatch);
  const updateAlgState     = useAppStore((s) => s.updateAlgorithmState);

  const [condition, setCondition]   = useState<Specialty | null>(initCondition ?? null);
  const [loading, setLoading]       = useState(false);
  const [routes, setRoutes]         = useState<RouteResponse | null>(null);
  const [error, setError]           = useState<string | null>(null);
  const [selecting, setSelecting]   = useState<'nearest' | 'specialty' | null>(null);

  // ── Fetch routes when condition is selected ──────────────────────────────────
  const fetchRoutes = useCallback(async (cond: Specialty) => {
    setLoading(true);
    setError(null);
    setRoutes(null);
    try {
      const { data } = await axios.post<RouteResponse>(`${API_BASE}/api/route-to-hospital`, {
        ambulance_id: ambulanceId,
        condition:    cond,
      });
      setRoutes(data);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail ?? err.message);
      } else {
        setError('Failed to fetch hospital routes.');
      }
    } finally {
      setLoading(false);
    }
  }, [ambulanceId]);

  const handleConditionSelect = useCallback((cond: Specialty) => {
    setCondition(cond);
    fetchRoutes(cond);
  }, [fetchRoutes]);

  // ── Select a route option ─────────────────────────────────────────────────────
  const handleSelectRoute = useCallback(async (which: 'nearest' | 'specialty') => {
    if (!routes) return;
    const option = which === 'nearest' ? routes.nearest : routes.nearest_specialty;
    setSelecting(which);
    try {
      const { data } = await axios.post(`${API_BASE}/api/confirm-hospital-route`, {
        ambulance_id: ambulanceId,
        hospital_id:  option.hospital.id,
        path:         option.path,
      });

      // Update dispatch in store
      setActiveDispatch(data);

      // Update algorithm state with the new path for canvas drawing
      updateAlgState({
        finalPath:     option.path,
        visitedNodes:  option.path,
        isRunning:     false,
        exploredEdges: [],
      });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail ?? err.message);
      } else {
        setError('Failed to confirm route.');
      }
    } finally {
      setSelecting(null);
    }
  }, [routes, ambulanceId, setActiveDispatch, updateAlgState]);

  const isSameHospital = routes &&
    routes.nearest.hospital.id === routes.nearest_specialty.hospital.id;

  return (
    <>
      <style>{`@keyframes hrSpin { from{transform:rotate(0deg)}to{transform:rotate(360deg)} }`}</style>

      <div style={{
        background:'#ffffff', border:'1px solid #e0e0e0', borderRadius:8,
        overflow:'hidden', fontFamily:"'JetBrains Mono',monospace",
        display:'flex', flexDirection:'column',
      }}>
        {/* ── Header ── */}
        <div style={{
          padding:'9px 13px', borderBottom:'1px solid #e0e0e0',
          display:'flex', alignItems:'center', gap:7,
          background:'linear-gradient(135deg,#f8f8f8,#ffffff)',
        }}>
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M6.5 1 L12 6.5 L6.5 12 L1 6.5 Z" stroke="#E24B4A" strokeWidth="1.2"/>
            <line x1="6.5" y1="4" x2="6.5" y2="9" stroke="#E24B4A" strokeWidth="1" strokeLinecap="round"/>
            <rect x="5.5" y="4" width="2" height="3" rx="0.5" fill="#E24B4A"/>
            <rect x="5.5" y="8" width="2" height="1.2" rx="0.4" fill="#E24B4A"/>
          </svg>
          <span style={{fontSize:11,color:'#666666',textTransform:'uppercase',letterSpacing:'0.08em'}}>
            Hospital Routing
          </span>
          <span style={{
            marginLeft:'auto',fontSize:9,color:'#999999',
            background:'#f4f4f4',border:'1px solid #e0e0e0',
            borderRadius:4,padding:'2px 7px',
          }}>
            AMB: {ambulanceId}
          </span>
        </div>

        <div style={{padding:'12px 13px',display:'flex',flexDirection:'column',gap:12}}>
          {/* ── Condition selector ── */}
          <div>
            <div style={{fontSize:9,color:'#999999',textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:8}}>
              Patient condition
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:5}}>
              {CONDITIONS.map(({ key, icon, color, border, bg }) => {
                const active = condition === key;
                return (
                  <button
                    key={key}
                    onClick={() => handleConditionSelect(key)}
                    disabled={loading}
                    style={{
                      padding:'7px 3px',borderRadius:6,
                      cursor: loading ? 'wait' : 'pointer',
                      background: active ? bg : '#f8f8f8',
                      border:`1.5px solid ${active ? border : '#e0e0e0'}`,
                      display:'flex',flexDirection:'column',alignItems:'center',gap:3,
                      transition:'all 0.15s',
                      outline: active ? `1px solid ${color}30` : 'none',
                      outlineOffset:1,
                    }}
                    onMouseEnter={e => !active && (e.currentTarget.style.borderColor = border+'60')}
                    onMouseLeave={e => !active && (e.currentTarget.style.borderColor = '#e0e0e0')}
                  >
                    <span style={{fontSize:13,lineHeight:1}}>{icon}</span>
                    <span style={{
                      fontSize:7, fontWeight:700, letterSpacing:'0.04em',
                      color: active ? color : '#999999', textTransform:'uppercase',
                      lineHeight:1.2, textAlign:'center',
                    }}>
                      {key}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Loading state ── */}
          {loading && (
            <div style={{
              display:'flex',alignItems:'center',justifyContent:'center',gap:8,
              padding:'16px 0', color:'#999999', fontSize:11,
            }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                style={{animation:'hrSpin 0.7s linear infinite'}}>
                <circle cx="7" cy="7" r="5.5" strokeOpacity="0.2"/>
                <path d="M7 1.5 A5.5 5.5 0 0 1 12.5 7"/>
              </svg>
              Finding optimal routes…
            </div>
          )}

          {/* ── Error ── */}
          {error && (
            <div style={{
              background:'rgba(226,75,74,0.08)',border:'1px solid rgba(226,75,74,0.2)',
              borderRadius:5,padding:'7px 10px',fontSize:10,color:'#E24B4A',
              display:'flex',alignItems:'center',gap:6,
            }}>
              <span>⚠</span><span>{error}</span>
            </div>
          )}

          {/* ── Route options ── */}
          {routes && !loading && (
            <>
              {isSameHospital ? (
                /* Same hospital for both options */
                <div>
                  <div style={{
                    fontSize:9,color:'#5cb85c',marginBottom:8,
                    display:'flex',alignItems:'center',gap:5,
                  }}>
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M2 5l2.5 2.5L8 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Nearest hospital also matches the required specialty
                  </div>
                  <OptionCard
                    label="Optimal Route"
                    option={routes.nearest}
                    onSelect={() => handleSelectRoute('nearest')}
                    selecting={selecting === 'nearest'}
                    tag="BEST MATCH"
                  />
                </div>
              ) : (
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
                  <OptionCard
                    label="Option A — Nearest"
                    option={routes.nearest}
                    onSelect={() => handleSelectRoute('nearest')}
                    selecting={selecting === 'nearest'}
                    tag="CLOSEST"
                  />
                  <OptionCard
                    label="Option B — Specialty"
                    option={routes.nearest_specialty}
                    onSelect={() => handleSelectRoute('specialty')}
                    selecting={selecting === 'specialty'}
                    tag="SPECIALTY"
                  />
                </div>
              )}

              {/* Trade-off indicator */}
              {!isSameHospital && (
                <div style={{
                  background:'#f8f8f8',border:'1px solid #e0e0e0',borderRadius:6,
                  padding:'7px 10px',display:'flex',flexDirection:'column',gap:4,
                }}>
                  <span style={{fontSize:8,color:'#999999',textTransform:'uppercase',letterSpacing:'0.07em'}}>
                    Trade-off
                  </span>
                  <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
                    <span style={{fontSize:9,color:'#666666'}}>
                      Specialty adds{' '}
                      <span style={{color:'#EF9F27',fontWeight:700}}>
                        +{(routes.nearest_specialty.distanceKm - routes.nearest.distanceKm).toFixed(1)} km
                      </span>
                      {' / '}
                      <span style={{color:'#EF9F27',fontWeight:700}}>
                        +{routes.nearest_specialty.etaMins - routes.nearest.etaMins} min
                      </span>
                    </span>
                    <span style={{fontSize:9,color:'#666666'}}>
                      for <span style={{color:SPECIALTY_CFG[condition!]?.color ?? '#9b9b8e'}}>{condition}</span> care
                    </span>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ── Empty state ── */}
          {!condition && !loading && !routes && (
            <div style={{
              display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
              height:60, gap:5,
            }}>
              <span style={{fontSize:10,color:'#999999'}}>Select a condition to find hospitals</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default HospitalRouting;