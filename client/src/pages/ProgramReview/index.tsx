import React from 'react';
import { useQuery } from '@tanstack/react-query';
import apiService from '../../services/api';
import { useFilters } from '../../hooks/useFilters';
import { GlobalFilters } from '../../components/Filters/GlobalFilters';
import { CheckCircle2, AlertTriangle, Target, MessageCircle, Zap, Calendar } from 'lucide-react';
import type { RecommendedAction } from '../../services/api';

const PRIORITY_COLORS: Record<string, string> = {
  High: '#f87171',
  Medium: '#fb923c',
  Low: '#facc15',
};

function Section({ icon, title, items, color }: {
  icon: React.ReactNode;
  title: string;
  items: string[];
  color: string;
}) {
  if (!items.length) return null;
  return (
    <div className="card p-5">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <span style={{ color }}>{icon}</span>
        <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>{title}</p>
      </div>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {items.map((item, i) => (
          <li key={i} style={{ display: 'flex', gap: 10, padding: '6px 0', borderBottom: i < items.length - 1 ? '1px solid #1e293b' : 'none' }}>
            <span style={{ color, marginTop: 2, flexShrink: 0 }}>•</span>
            <span style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.5 }}>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProgramReviewPage() {
  const { filters } = useFilters();

  const { data, isLoading } = useQuery({
    queryKey: ['summary', filters],
    queryFn: () => apiService.getDashboardSummary(filters),
    staleTime: 30_000,
  });

  const summary = data?.summary;
  const actions = data?.actions ?? [];

  return (
    <div style={{ padding: '28px 32px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#f1f5f9' }}>Program Review Summary</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
            Auto-generated from computed metrics — no AI involved
          </p>
        </div>
        <GlobalFilters />
      </div>

      {isLoading && (
        <div style={{ textAlign: 'center', padding: 48, color: '#475569' }}>Generating summary...</div>
      )}

      {summary && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
          <Section
            icon={<CheckCircle2 size={16} />}
            title="Achievements"
            items={summary.achievements}
            color="#4ade80"
          />
          <Section
            icon={<AlertTriangle size={16} />}
            title="Risks Identified"
            items={summary.risks}
            color="#f87171"
          />
          <Section
            icon={<Target size={16} />}
            title="Priority Areas"
            items={summary.priorityAreas}
            color="#fb923c"
          />
          <Section
            icon={<MessageCircle size={16} />}
            title="Discussion Points"
            items={summary.discussionPoints}
            color="#818cf8"
          />
        </div>
      )}

      {/* Recommended Actions */}
      {actions.length > 0 && (
        <div className="card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={16} color="#818cf8" />
            <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>
              Recommended Actions ({actions.length})
            </p>
          </div>
          <div style={{ padding: '8px 0' }}>
            {actions.map((action: RecommendedAction, i: number) => (
              <div
                key={i}
                style={{
                  padding: '14px 20px',
                  borderBottom: i < actions.length - 1 ? '1px solid #1e293b' : 'none',
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: 16,
                  alignItems: 'start',
                }}
              >
                <div>
                  <p style={{ margin: '0 0 6px', fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>
                    {action.action}
                  </p>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 12, color: '#64748b' }}>
                      Owner: <span style={{ color: '#94a3b8' }}>{action.owner}</span>
                    </span>
                    <span style={{ fontSize: 12, color: '#64748b' }}>
                      Metric: <span style={{ color: '#94a3b8' }}>{action.linkedMetric}</span>
                    </span>
                    <span style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={11} />
                      Due: <span style={{ color: '#94a3b8' }}>{action.dueDate}</span>
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '3px 10px',
                      borderRadius: 999,
                      background: `${PRIORITY_COLORS[action.priority]}20`,
                      color: PRIORITY_COLORS[action.priority],
                      border: `1px solid ${PRIORITY_COLORS[action.priority]}40`,
                    }}
                  >
                    {action.priority}
                  </span>
                  <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 999, background: '#172033', color: '#64748b', border: '1px solid #1e293b' }}>
                    {action.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
