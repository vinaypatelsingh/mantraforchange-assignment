import React from 'react';
import { useQuery } from '@tanstack/react-query';
import apiService from '../../services/api';
import { useFilters } from '../../hooks/useFilters';
import { GlobalFilters } from '../../components/Filters/GlobalFilters';
import { RiskBadge } from '../../components/RiskBadge';
import { PerformanceTable } from '../../components/Tables/PerformanceTable';
import { RiskPieChart, RankingBarChart } from '../../components/Charts';
import type { RiskSchool } from '../../services/api';

export function RiskAnalysisPage() {
  const { filters } = useFilters();

  const { data, isLoading } = useQuery({
    queryKey: ['risks', filters],
    queryFn: () => apiService.getRisks(filters),
    staleTime: 30_000,
  });

  const dist = data?.distribution;

  const toPieData = (d: Record<string, number> | undefined) =>
    d
      ? Object.entries(d)
          .map(([name, value]) => ({ name, value }))
          .filter((e) => e.value > 0)
      : [];

  const columns = [
    { key: 'schoolName', label: 'School', sortable: true },
    { key: 'district', label: 'District', sortable: true },
    { key: 'block', label: 'Block', sortable: true },
    { key: 'month', label: 'Month', sortable: true },
    { key: 'attendanceRate', label: 'Attendance %', sortable: true, align: 'right' as const,
      render: (r: RiskSchool) => `${r.attendanceRate}%` },
    { key: 'attendanceRisk', label: 'Attendance Risk', sortable: false,
      render: (r: RiskSchool) => <RiskBadge status={r.attendanceRisk} size="sm" /> },
    { key: 'participationRisk', label: 'Participation Risk', sortable: false,
      render: (r: RiskSchool) => <RiskBadge status={r.participationRisk} size="sm" /> },
    { key: 'evidenceRisk', label: 'Evidence Risk', sortable: false,
      render: (r: RiskSchool) => <RiskBadge status={r.evidenceRisk} size="sm" /> },
    { key: 'overallRisk', label: 'Overall', sortable: false,
      render: (r: RiskSchool) => <RiskBadge status={r.overallRisk} /> },
  ];

  return (
    <div style={{ padding: '28px 32px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#f1f5f9' }}>Risk Analysis</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
            Deterministic risk classification — no AI involved
          </p>
        </div>
        <GlobalFilters />
      </div>

      {/* Legend */}
      <div className="card p-5" style={{ marginBottom: 20 }}>
        <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#94a3b8' }}>Risk Classification Rules</p>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          {[
            { label: 'On Track', range: '≥ 75%', color: '#4ade80' },
            { label: 'Behind', range: '60–74%', color: '#facc15' },
            { label: 'At Risk', range: '35–59%', color: '#fb923c' },
            { label: 'Critical', range: '< 35%', color: '#f87171' },
          ].map(({ label, range, color }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: color, display: 'inline-block' }} />
              <span style={{ fontSize: 13, color: '#94a3b8' }}>
                <strong style={{ color }}>{label}</strong> — {range}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Risk distributions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
        <RiskPieChart data={toPieData(dist?.attendance)} title="Attendance Risk" />
        <RiskPieChart data={toPieData(dist?.participation)} title="Participation Risk" />
        <RiskPieChart data={toPieData(dist?.evidence)} title="Evidence Submission Risk" />
      </div>

      {/* School-level risk table */}
      <div className="card">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #1e293b' }}>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>
            School-Level Risk Details
            <span style={{ marginLeft: 8, fontSize: 12, color: '#475569' }}>
              ({data?.totalRecords ?? 0} records)
            </span>
          </p>
        </div>
        {isLoading ? (
          <div style={{ padding: 32, textAlign: 'center', color: '#475569' }}>Loading...</div>
        ) : (
          <PerformanceTable
            columns={columns as any}
            data={(data?.schoolRisks ?? []) as any[]}
            keyField="schoolCode"
          />
        )}
      </div>
    </div>
  );
}
