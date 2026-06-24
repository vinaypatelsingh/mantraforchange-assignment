import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface KPICardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  delta?: number;
  direction?: 'up' | 'down' | 'same';
  icon?: React.ReactNode;
  accentColor?: string;
  loading?: boolean;
}

export function KPICard({
  label,
  value,
  subtitle,
  delta,
  direction,
  icon,
  accentColor = '#6366f1',
  loading = false,
}: KPICardProps) {
  if (loading) {
    return (
      <div className="card kpi-card p-5">
        <div className="animate-pulse-slow">
          <div style={{ height: 12, background: '#1e293b', borderRadius: 6, width: '60%', marginBottom: 12 }} />
          <div style={{ height: 32, background: '#1e293b', borderRadius: 6, width: '40%', marginBottom: 8 }} />
          <div style={{ height: 10, background: '#1e293b', borderRadius: 6, width: '80%' }} />
        </div>
      </div>
    );
  }

  return (
    <div className="card kpi-card p-5" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Accent gradient top bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, ${accentColor}, ${accentColor}88)`,
        }}
      />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <p style={{ fontSize: 12, fontWeight: 500, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
          {label}
        </p>
        {icon && (
          <span style={{ color: accentColor, opacity: 0.8 }}>{icon}</span>
        )}
      </div>

      <p style={{ fontSize: 28, fontWeight: 700, color: '#f1f5f9', margin: '0 0 6px 0', lineHeight: 1 }}>
        {value}
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {direction && delta !== undefined && delta !== 0 && (
          <span
            className={direction === 'up' ? 'trend-up' : 'trend-down'}
            style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, fontWeight: 600 }}
          >
            {direction === 'up' ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {direction === 'up' ? '+' : ''}{delta?.toFixed(1)}%
          </span>
        )}
        {direction === 'same' && (
          <span className="trend-same" style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12 }}>
            <Minus size={13} /> No change
          </span>
        )}
        {subtitle && (
          <span style={{ fontSize: 12, color: '#64748b' }}>{subtitle}</span>
        )}
      </div>
    </div>
  );
}
