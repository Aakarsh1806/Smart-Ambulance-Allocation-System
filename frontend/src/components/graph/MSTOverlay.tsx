import React, { useState, useCallback } from 'react';
import { useAppStore } from '../../store/appStore';
import type { Edge } from '../../types';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

const IconTree = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="6.5" cy="2"    r="1.2" fill="currentColor" stroke="none"/>
    <circle cx="2"   cy="9"    r="1.2" fill="currentColor" stroke="none"/>
    <circle cx="11"  cy="9"    r="1.2" fill="currentColor" stroke="none"/>
    <circle cx="6.5" cy="11.5" r="1.2" fill="currentColor" stroke="none"/>
    <line x1="6.5" y1="2" x2="2"   y2="9"/>
    <line x1="6.5" y1="2" x2="11"  y2="9"/>
    <line x1="6.5" y1="2" x2="6.5" y2="11.5"/>
  </svg>
);

const IconSpinner = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"
    style={{ animation: 'mst-spin 0.7s linear infinite' }}>
    <circle cx="6.5" cy="6.5" r="5" strokeOpacity="0.25"/>
    <path d="M6.5 1.5 A5 5 0 0 1 11.5 6.5"/>
  </svg>
);

const IconClose = () => (
  <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <line x1="2" y1="2" x2="9" y2="9"/>
    <line x1="9" y1="2" x2="2" y2="9"/>
  </svg>
);

const MSTOverlay: React.FC = () => {
  const showMST     = useAppStore((s) => s.showMST);
  const mstEdges    = useAppStore((s) => s.mstEdges);
  const toggleMST   = useAppStore((s) => s.toggleMST);
  const setMstEdges = useAppStore((s) => s.setMstEdges);

  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const totalWeight = (mstEdges ?? []).reduce((acc, e) => acc + (e.weight ?? 0), 0);

  const fetchMST = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/mst`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      // Backend returns a flat array of edges directly
      const edges: Edge[] = Array.isArray(data) ? data : (data.edges ?? []);
      setMstEdges(edges);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch MST');
      setMstEdges([]);
    } finally {
      setLoading(false);
    }
  }, [setMstEdges]);

  const handleToggle = useCallback(async () => {
    if (showMST) {
      toggleMST();
      return;
    }
    if ((mstEdges ?? []).length === 0) {
      await fetchMST();
    }
    toggleMST();
  }, [showMST, mstEdges, fetchMST, toggleMST]);

  const handleHide = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (showMST) toggleMST();
  }, [showMST, toggleMST]);

  const handleRefresh = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    await fetchMST();
  }, [fetchMST]);

  return (
    <>
      <style>{`@keyframes mst-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      <div style={{
        background: '#ffffff',
        border: `1px solid ${showMST ? '#a3e635' : '#e2e8f0'}`,
        borderRadius: 8, overflow: 'hidden',
        fontFamily: "'JetBrains Mono', monospace",
        transition: 'border-color 0.2s',
      }}>
        <button
          onClick={handleToggle}
          disabled={loading}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '9px 13px', background: 'transparent',
            border: 'none', cursor: loading ? 'wait' : 'pointer',
            width: '100%', textAlign: 'left',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = '#f1f5f9'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
        >
          <span style={{ color: showMST ? '#16a34a' : '#1e293b' }}>
            {loading ? <IconSpinner /> : <IconTree />}
          </span>
          <span style={{ fontSize: 11, color: showMST ? '#15803d' : '#1e293b', fontWeight: 600, flex: 1 }}>
            {loading ? 'Computing MST…' : showMST ? 'Hide MST' : 'Show MST'}
          </span>
          {showMST && (
            <span style={{
              fontSize: 9, fontWeight: 700, color: '#15803d',
              background: 'rgba(21,128,61,0.12)', border: '1px solid rgba(21,128,61,0.3)',
              borderRadius: 3, padding: '1px 5px', letterSpacing: '0.06em',
            }}>ON</span>
          )}
          {showMST && (
            <span role="button" onClick={handleHide} style={{ color: '#1e293b', display: 'flex', cursor: 'pointer', padding: '0 2px' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLSpanElement).style.color = '#ef4444'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLSpanElement).style.color = '#1e293b'; }}>
              <IconClose />
            </span>
          )}
        </button>

        {showMST && (mstEdges ?? []).length > 0 && (
          <div style={{ borderTop: '1px solid #e2e8f0', padding: '10px 13px 11px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              {[
                { label: 'Edges',     value: mstEdges.length },
                { label: 'Total km',  value: totalWeight.toFixed(1) },
                { label: 'Hospitals', value: new Set(mstEdges.flatMap((e) => [e.source, e.target]).filter((id) => id.startsWith('h'))).size },
              ].map(({ label, value }) => (
                <div key={label} style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  padding: '5px 10px', background: '#f8fafc', border: '1px solid #e2e8f0',
                  borderRadius: 6, minWidth: 64,
                }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: '#16a34a', fontFamily: "'JetBrains Mono', monospace" }}>{value}</span>
                  <span style={{ fontSize: 9, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', marginTop: 1 }}>{label}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width="28" height="6" viewBox="0 0 28 6">
                <line x1="0" y1="3" x2="28" y2="3" stroke="#16a34a" strokeWidth="2" strokeDasharray="4 2"/>
              </svg>
              <span style={{ fontSize: 10, color: '#475569' }}>MST road (Kruskal's algorithm)</span>
            </div>
            <button onClick={handleRefresh} disabled={loading} style={{
              alignSelf: 'flex-start', fontSize: 10,
              fontFamily: "'JetBrains Mono', monospace",
              color: '#475569', background: 'transparent',
              border: '1px solid #e2e8f0', borderRadius: 4,
              padding: '3px 9px', cursor: loading ? 'wait' : 'pointer',
              display: 'flex', alignItems: 'center', gap: 5,
            }}>
              {loading ? <IconSpinner /> : '↻'} Recompute
            </button>
          </div>
        )}

        {error && (
          <div style={{
            borderTop: '1px solid #fecaca', padding: '7px 13px',
            fontSize: 10, color: '#ef4444', background: '#fef2f2',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <span>⚠ {error}</span>
            <button onClick={() => setError(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>✕</button>
          </div>
        )}
      </div>
    </>
  );
};

export default MSTOverlay;