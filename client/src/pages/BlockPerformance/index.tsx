import React from 'react';
import { useQuery } from '@tanstack/react-query';
import apiService from '../../services/api';
import { useFilters } from '../../hooks/useFilters';
import { GlobalFilters } from '../../components/Filters/GlobalFilters';
import { RiskBadge } from '../../components/RiskBadge';
import { PerformanceTable } from '../../components/Tables/PerformanceTable';
import { RankingBarChart } from '../../components/Charts';
import type { BlockStats } from '../../services/api';
import { Trophy, AlertOctagon } from 'lucide-react';

export function BlockPerformancePage() {
  const { filters } = useFilters();

  const { data, isLoading } = useQuery({
    queryKey: ['blocks', filters],
    queryFn: () => apiService.getBlocks(filters),
    staleTime: 30_000,
  });

  const blocks = data?.blocks ?? [];
  const top5 = [...blocks].sort((a, b) => b.attendancePct - a.attendancePct).slice(0, 5);
  const bottom5 = [...blocks].sort((a, b) => a.attendancePct - b.attendancePct).slice(0, 5);

  const barData = (blocks as BlockStats[]).map((b) => ({
    name: b.block,
    attendance: b.attendancePct,
    participation: b.participationPct,
    evidence: b.evidencePct,
  }));

  const columns = [
    { key: 'block', label: 'Block', sortable: true },
    { key: 'district', label: 'District', sortable: true },
    { key: 'totalSchools', label: 'Schools', sortable: true, align: 'right' as const },
    { key: 'attendancePct', label: 'Attendance %', sortable: true, align: 'right' as const,
      render: (r: BlockStats) => `${r.attendancePct}%` },
    { key: 'participationPct', label: 'Participation %', sortable: true, align: 'right' as const,
      render: (r: BlockStats) => `${r.participationPct}%` },
    { key: 'evidencePct', label: 'Evidence %', sortable: true, align: 'right' as const,
      render: (r: BlockStats) => `${r.evidencePct}%` },
    { key: 'riskStatus', label: 'Risk Status', sortable: false,
      render: (r: BlockStats) => <RiskBadge status={r.riskStatus} /> },
  ];

  return (
    <div style={{ padding: '28px 32px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#f1f5f9' }}>Block Performance</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>Aggregated metrics by block</p>
        </div>
        <GlobalFilters showGradeSubject={false} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div className="card p-5">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Trophy size={16} color="#facc15" />
            <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>Top Performing Blocks</p>
          </div>
          {top5.map((b, i) => (
            <div key={b.block + b.district} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < top5.length - 1 ? '1px solid #1e293b' : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: '#475569', width: 18 }}>#{i + 1}</span>
                <div>
                  <span style={{ fontSize: 13, color: '#e2e8f0', fontWeight: 500 }}>{b.block}</span>
                  <span style={{ fontSize: 11, color: '#475569', marginLeft: 6 }}>{b.district}</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 13, color: '#818cf8' }}>{b.attendancePct}%</span>
                <RiskBadge status={b.riskStatus} size="sm" />
              </div>
            </div>
          ))}
        </div>

        <div className="card p-5">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <AlertOctagon size={16} color="#f87171" />
            <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>Needs Intervention</p>
          </div>
          {bottom5.map((b, i) => (
            <div key={b.block + b.district} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < bottom5.length - 1 ? '1px solid #1e293b' : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: '#475569', width: 18 }}>#{i + 1}</span>
                <div>
                  <span style={{ fontSize: 13, color: '#e2e8f0', fontWeight: 500 }}>{b.block}</span>
                  <span style={{ fontSize: 11, color: '#475569', marginLeft: 6 }}>{b.district}</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 13, color: '#f87171' }}>{b.attendancePct}%</span>
                <RiskBadge status={b.riskStatus} size="sm" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <RankingBarChart data={barData} title="Block Ranking — Attendance, Participation & Evidence" orientation="horizontal" />
      </div>

      <div className="card">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #1e293b' }}>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>All Blocks ({blocks.length})</p>
        </div>
        {isLoading ? (
          <div style={{ padding: 32, textAlign: 'center', color: '#475569' }}>Loading...</div>
        ) : (
          <PerformanceTable columns={columns as any} data={blocks as any[]} keyField="block" />
        )}
      </div>
    </div>
  );
}
