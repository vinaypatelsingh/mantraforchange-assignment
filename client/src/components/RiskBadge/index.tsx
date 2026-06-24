import React from 'react';

type RiskStatus = 'On Track' | 'Behind' | 'At Risk' | 'Critical';

const classMap: Record<RiskStatus, string> = {
  'On Track': 'risk-on-track',
  'Behind': 'risk-behind',
  'At Risk': 'risk-at-risk',
  'Critical': 'risk-critical',
};

const dotColor: Record<RiskStatus, string> = {
  'On Track': '#4ade80',
  'Behind': '#facc15',
  'At Risk': '#fb923c',
  'Critical': '#f87171',
};

interface RiskBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export function RiskBadge({ status, size = 'md' }: RiskBadgeProps) {
  const s = status as RiskStatus;
  const cls = classMap[s] || 'risk-behind';
  const dot = dotColor[s] || '#94a3b8';
  const pad = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${pad} ${cls}`}
      style={{ letterSpacing: '0.02em' }}
    >
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: dot, flexShrink: 0 }} />
      {status}
    </span>
  );
}
