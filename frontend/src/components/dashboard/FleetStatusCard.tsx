import React from 'react';
import { useAppStore } from '../../store/appStore';

// ─── Metric card sub-component ───────────────────────────────────────────────
interface MetricCardProps {
  label: string;
  value: number;
  color: string;
  icon: React.ReactNode;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, color, icon }) => (
  <div
    style={{
      background: '#ffffff',
      border: '1px solid #e0e0e0',
      borderRadius: 10,
      padding: '18px 16px',
      flex: 1,
      minWidth: 130,
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      transition: 'border-color 0.2s, transform 0.2s',
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.borderColor = color + '60';
      e.currentTarget.style.transform = 'translateY(-1px)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.borderColor = '#e0e0e0';
      e.currentTarget.style.transform = 'translateY(0)';
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ color, opacity: 0.7, display: 'flex', alignItems: 'center' }}>
        {icon}
      </span>
      <span
        style={{
          fontSize: 9,
          color: '#666',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          fontWeight: 600,
          fontFamily: "'JetBrains Mono', monospace",
        }}
      >
        {label}
      </span>
    </div>
    <span
      style={{
        fontSize: 32,
        fontWeight: 800,
        color,
        letterSpacing: '-0.02em',
        fontFamily: "'JetBrains Mono', monospace",
        lineHeight: 1,
      }}
    >
      {value}
    </span>
  </div>
);

// ─── Component ────────────────────────────────────────────────────────────────
const FleetStatusCard: React.FC = () => {
  const ambulances = useAppStore((s) => s.ambulances);
  const incidents = useAppStore((s) => s.incidents);

  const total = ambulances.length || 40;
  const free = ambulances.filter((a) => a.status === 'free').length;
  const busy = ambulances.filter((a) => a.status === 'busy').length;
  const activeIncidents = incidents.filter((i) => i.status !== 'resolved').length;

  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <MetricCard
        label="Total Ambulances"
        value={total}
        color="#c8c6be"
        icon={
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="4" width="14" height="8" rx="2" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="4.5" cy="12.5" r="1.5" fill="currentColor" />
            <circle cx="11.5" cy="12.5" r="1.5" fill="currentColor" />
            <line x1="8" y1="5.5" x2="8" y2="10.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="5.5" y1="8" x2="10.5" y2="8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        }
      />
      <MetricCard
        label="Free"
        value={free}
        color="#5cb85c"
        icon={
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
            <path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        }
      />
      <MetricCard
        label="Busy"
        value={busy}
        color="#E24B4A"
        icon={
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
            <line x1="5.5" y1="5.5" x2="10.5" y2="10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <line x1="10.5" y1="5.5" x2="5.5" y2="10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        }
      />
      <MetricCard
        label="Active Incidents"
        value={activeIncidents}
        color="#EF9F27"
        icon={
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 2 L14.5 13 H1.5 Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
            <line x1="8" y1="6.5" x2="8" y2="9.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="8" cy="11.2" r="0.7" fill="currentColor" />
          </svg>
        }
      />
    </div>
  );
};

export default FleetStatusCard;
