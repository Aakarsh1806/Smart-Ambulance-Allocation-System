import React, { useEffect, useState } from 'react';
import FleetStatusCard from './FleetStatusCard';
import ResponseTimeChart from './ResponseTimeChart';
import { HOSPITALS } from '../../data/graphData';
import type { Specialty } from '../../types';

// ─── Props ────────────────────────────────────────────────────────────────────
interface Props {
  isOpen: boolean;
  onClose: () => void;
}

// ─── Specialty color config ───────────────────────────────────────────────────
const SPECIALTY_COLORS: Record<Specialty, { color: string; bg: string; border: string }> = {
  Cardiac:       { color: '#E24B4A', bg: 'rgba(226,75,74,0.10)',  border: 'rgba(226,75,74,0.25)' },
  Trauma:        { color: '#EF9F27', bg: 'rgba(239,159,39,0.10)', border: 'rgba(239,159,39,0.25)' },
  Neuro:         { color: '#a78bfa', bg: 'rgba(167,139,250,0.10)',border: 'rgba(167,139,250,0.25)' },
  General:       { color: '#9b9b8e', bg: 'rgba(155,155,142,0.08)',border: 'rgba(155,155,142,0.2)' },
  Maternity:     { color: '#f9a8d4', bg: 'rgba(249,168,212,0.10)',border: 'rgba(249,168,212,0.25)' },
  Paediatric:    { color: '#60d0a0', bg: 'rgba(96,208,160,0.10)', border: 'rgba(96,208,160,0.25)' },
  Ophthalmology: { color: '#38bdf8', bg: 'rgba(56,189,248,0.10)', border: 'rgba(56,189,248,0.25)' },
};

// ─── Component ────────────────────────────────────────────────────────────────
const AnalyticsDashboard: React.FC<Props> = ({ isOpen, onClose }) => {
  const [visible, setVisible] = useState(false);

  // Animate in/out
  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
    }
  }, [isOpen]);

  // Build specialty breakdown
  const specialtyCount: Record<Specialty, number> = {} as Record<Specialty, number>;
  for (const h of HOSPITALS) {
    specialtyCount[h.specialty] = (specialtyCount[h.specialty] || 0) + 1;
  }

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.3)',
          zIndex: 90,
          opacity: visible ? 1 : 0,
          transition: 'opacity 0.3s',
        }}
      />

      {/* Panel */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: '60vh',
          background: '#ffffff',
          borderTop: '1px solid #e0e0e0',
          borderRadius: '16px 16px 0 0',
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
          fontFamily: "'JetBrains Mono', monospace",
          transform: visible ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: '0 -8px 40px rgba(0,0,0,0.15)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 24px',
            borderBottom: '1px solid #e0e0e0',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <rect x="1" y="9" width="4" height="8" rx="1" fill="#378ADD" />
              <rect x="7" y="5" width="4" height="12" rx="1" fill="#EF9F27" />
              <rect x="13" y="1" width="4" height="16" rx="1" fill="#5cb85c" />
            </svg>
            <span
              style={{
                fontSize: 14,
                color: '#1a1a1a',
                fontWeight: 700,
                letterSpacing: '0.04em',
              }}
            >
              Analytics Dashboard
            </span>
          </div>

          {/* Close button */}
          <button
            onClick={onClose}
            style={{
              background: '#f4f4f4',
              border: '1px solid #e0e0e0',
              borderRadius: 8,
              width: 32,
              height: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#999',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#E24B4A';
              e.currentTarget.style.color = '#E24B4A';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e0e0e0';
              e.currentTarget.style.color = '#999';
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <line x1="3" y1="3" x2="11" y2="11" />
              <line x1="11" y1="3" x2="3" y2="11" />
            </svg>
          </button>
        </div>

        {/* Scrollable content */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 24,
          }}
        >
          {/* Fleet Status */}
          <FleetStatusCard />

          {/* Response Time Chart */}
          <div
            style={{
              background: '#f8f8f8',
              border: '1px solid #e0e0e0',
              borderRadius: 10,
              padding: '18px 20px',
            }}
          >
            <ResponseTimeChart />
          </div>

          {/* Specialty Breakdown */}
          <div>
            <div
              style={{
                fontSize: 10,
                color: '#666666',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: 10,
                fontWeight: 600,
              }}
            >
              Hospital Specialty Breakdown
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {Object.entries(specialtyCount).map(([specialty, count]) => {
                const cfg = SPECIALTY_COLORS[specialty as Specialty];
                return (
                  <div
                    key={specialty}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      background: cfg.bg,
                      border: `1px solid ${cfg.border}`,
                      borderRadius: 6,
                      padding: '5px 10px',
                      transition: 'transform 0.15s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.04)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: cfg.color,
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        fontSize: 10,
                        color: cfg.color,
                        fontWeight: 700,
                      }}
                    >
                      {specialty}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 800,
                        color: cfg.color,
                        marginLeft: 2,
                      }}
                    >
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AnalyticsDashboard;
