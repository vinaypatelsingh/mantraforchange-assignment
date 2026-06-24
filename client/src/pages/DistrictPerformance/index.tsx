import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import apiService from '../../services/api';
import { useFilters } from '../../hooks/useFilters';
import { GlobalFilters } from '../../components/Filters/GlobalFilters';
import { RiskBadge } from '../../components/RiskBadge';
import { PerformanceTable } from '../../components/Tables/PerformanceTable';
import { RankingBarChart } from '../../components/Charts';
import type { DistrictStats } from '../../services/api';
import { Trophy, AlertOctagon } from 'lucide-react';

export function DistrictPerformancePage() {
  const { filters } = useFilters();
  const [view, setView] = useState<'top' | 'bottom'>('top');

  const { data, isLoading } = useQuery({
    queryKey: ['districts', filters],
    queryFn: () => apiService.getDistricts(filters),
    staleTime: 30_000,
  });

  const districts = data?.districts ?? [];
  const sorted = [...districts].sort((a, b) => b.attendancePct - a.attendancePct);
  const top5 = sorted.slice(0, 5);
  const bottom5 = [...districts].sort((a, b) => a.attendancePct - b.attendancePct).slice(0, 5);

  const barData = (districts as DistrictStats[]).map((d) => ({
    name: d.district,
    attendance: d.attendancePct,
    participation: d.participationPct,
    evidence: d.evidencePct,
  }));

  const columns = [
    { key: 'district', label: 'District', sortable: true },
    { key: 'totalSchools', label: 'Schools', sortable: true, align: 'right' as const },
    { key: 'attendancePct', label: 'Attendance %', sortable: true, align: 'right' as const,
      render: (r: DistrictStats) => `${r.attendancePct}%` },
    { key: 'participationPct', label: 'Participation %', sortable: true, align: 'right' as const,
      render: (r: DistrictStats) => `${r.participationPct}%` },
    { key: 'evidencePct', label: 'Evidence %', sortable: true, align: 'right' as const,
      render: (r: DistrictStats) => `${r.evidencePct}%` },
    { key: 'riskStatus', label: 'Risk Status', sortable: false,
      render: (r: DistrictStats) => <RiskBadge status={r.riskStatus} /> },
  ];

  return (
    <div style={{ padding: '28px 32px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#f1f5f9' }}>District Performance</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>Aggregated metrics by district</p>
        </div>
        <GlobalFilters showGradeSubject={false} />
      </div>

      {/* Top/Bottom quick view */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        {/* Top Performers */}
        <div className="card p-5">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Trophy size={16} color="#facc15" />
            <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>Top Performing Districts</p>
          </div>
          {top5.map((d, i) => (
            <div key={d.district} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < top5.length - 1 ? '1px solid #1e293b' : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: '#475569', width: 18, textAlign: 'center' }}>#{i + 1}</span>
                <span style={{ fontSize: 13, color: '#e2e8f0', fontWeight: 500 }}>{d.district}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 13, color: '#818cf8' }}>{d.attendancePct}%</span>
                <RiskBadge status={d.riskStatus} size="sm" />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom performers */}
        <div className="card p-5">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <AlertOctagon size={16} color="#f87171" />
            <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>Needs Attention</p>
          </div>
          {bottom5.map((d, i) => (
            <div key={d.district} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < bottom5.length - 1 ? '1px solid #1e293b' : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: '#475569', width: 18, textAlign: 'center' }}>#{i + 1}</span>
                <span style={{ fontSize: 13, color: '#e2e8f0', fontWeight: 500 }}>{d.district}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 13, color: '#f87171' }}>{d.attendancePct}%</span>
                <RiskBadge status={d.riskStatus} size="sm" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bar Chart */}
      <div style={{ marginBottom: 20 }}>
        <RankingBarChart data={barData} title="District Ranking — Attendance, Participation & Evidence" orientation="horizontal" />
      </div>

      {/* Full table */}
      <div className="card">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #1e293b' }}>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>
            All Districts ({districts.length})
          </p>
        </div>
        {isLoading ? (
          <div style={{ padding: 32, textAlign: 'center', color: '#475569' }}>Loading...</div>
        ) : (
          <PerformanceTable columns={columns as any} data={districts as any[]} keyField="district" />
        )}
      </div>
    </div>
  );
}
