import React, { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { getIncidentHistory } from '../../api/analytics';
import type { Incident } from '../../types';

// ─── Types ────────────────────────────────────────────────────────────────────
interface ChartPoint {
  name: string;
  responseTime: number;
}

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
const CustomTooltip: React.FC<{
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #e0e0e0',
        borderRadius: 6,
        padding: '8px 12px',
        fontFamily: "'JetBrains Mono', monospace",
      }}
    >
      <div style={{ fontSize: 10, color: '#666666', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 13, color: '#378ADD', fontWeight: 700 }}>
        {payload[0].value.toFixed(1)} min
      </div>
    </div>
  );
};

// ─── Component ────────────────────────────────────────────────────────────────
const ResponseTimeChart: React.FC = () => {
  const [data, setData] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const incidents: Incident[] = await getIncidentHistory();

        // Filter only resolved incidents that have timing data
        const resolved = incidents.filter(
          (inc) =>
            inc.status === 'resolved' &&
            inc.createdAt &&
            (inc as Incident & { resolvedAt?: string }).resolvedAt
        );

        // Take the last 10
        const last10 = resolved.slice(-10);

        const chartData: ChartPoint[] = last10.map((inc, idx) => {
          const created = new Date(inc.createdAt).getTime();
          const resolvedAt = (inc as Incident & { resolvedAt?: string }).resolvedAt;
          const resolvedTime = resolvedAt ? new Date(resolvedAt).getTime() : created;
          const responseTime = (resolvedTime - created) / 60000; // ms → minutes

          return {
            name: `Incident ${idx + 1}`,
            responseTime: Math.max(0, responseTime),
          };
        });

        if (!cancelled) setData(chartData);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load history');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: 200,
          color: '#999999',
          fontSize: 12,
          fontFamily: "'JetBrains Mono', monospace",
          gap: 8,
        }}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          style={{ animation: 'spin 0.7s linear infinite' }}
        >
          <circle cx="7" cy="7" r="5" strokeOpacity="0.25" />
          <path d="M7 2 A5 5 0 0 1 12 7" />
        </svg>
        Loading chart data…
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: 200,
          color: '#E24B4A',
          fontSize: 11,
          fontFamily: "'JetBrains Mono', monospace",
        }}
      >
        ⚠ {error}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: 200,
          gap: 8,
        }}
      >
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <rect
            x="2"
            y="2"
            width="28"
            height="28"
            rx="4"
            stroke="#e0e0e0"
            strokeWidth="1.5"
          />
          <path
            d="M6 24 L12 16 L18 20 L26 8"
            stroke="#cccccc"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span
          style={{
            fontSize: 12,
            color: '#666666',
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          No incident history yet
        </span>
        <span
          style={{
            fontSize: 10,
            color: '#999999',
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          Dispatch incidents to see response times
        </span>
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          fontSize: 10,
          color: '#666',
          fontFamily: "'JetBrains Mono', monospace",
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          marginBottom: 12,
        }}
      >
        Average Response Time — Last {data.length} Incidents
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 9, fill: '#666666', fontFamily: "'JetBrains Mono', monospace" }}
            stroke="#e0e0e0"
            axisLine={{ stroke: '#e0e0e0' }}
            tickLine={{ stroke: '#e0e0e0' }}
          />
          <YAxis
            tick={{ fontSize: 9, fill: '#666666', fontFamily: "'JetBrains Mono', monospace" }}
            stroke="#e0e0e0"
            axisLine={{ stroke: '#e0e0e0' }}
            tickLine={{ stroke: '#e0e0e0' }}
            label={{
              value: 'min',
              angle: -90,
              position: 'insideLeft',
              style: { fontSize: 9, fill: '#999999' },
            }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="responseTime"
            stroke="#378ADD"
            strokeWidth={2}
            dot={{ fill: '#378ADD', r: 4, strokeWidth: 0 }}
            activeDot={{ fill: '#378ADD', r: 6, strokeWidth: 2, stroke: '#ffffff' }}
            animationDuration={800}
          />
        </LineChart>
      </ResponsiveContainer>

      <style>{`@keyframes spin { from{transform:rotate(0deg)}to{transform:rotate(360deg)} }`}</style>
    </div>
  );
};

export default ResponseTimeChart;
