import React from 'react';
import { useQuery } from '@tanstack/react-query';
import apiService from '../../services/api';
import { useFilters } from '../../hooks/useFilters';
import { GlobalFilters } from '../../components/Filters/GlobalFilters';
import { KPICard } from '../../components/KPI/KPICard';
import { TrendChart, RankingBarChart, RiskPieChart } from '../../components/Charts';
import { Users, School, CheckSquare, Image, BookOpen, TrendingUp } from 'lucide-react';

const MONTHS = ['July', 'August', 'September'];

function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#f1f5f9' }}>{title}</h1>
      {subtitle && <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>{subtitle}</p>}
    </div>
  );
}

export function DashboardPage() {
  const { filters } = useFilters();

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', filters],
    queryFn: () => apiService.getDashboard(filters),
    staleTime: 30_000,
  });

  // Build trend data across all months
  const { data: trendData, isLoading: trendLoading } = useQuery({
    queryKey: ['dashboard-trend'],
    queryFn: async () => {
      const results = await Promise.all(
        MONTHS.map((m) => apiService.getDashboard({ ...filters, month: m }))
      );
      return MONTHS.map((m, i) => ({
        month: m,
        attendance: results[i]?.kpis?.attendancePct ?? 0,
        participation: results[i]?.kpis?.participationPct ?? 0,
        evidence: results[i]?.kpis?.evidencePct ?? 0,
      }));
    },
    staleTime: 60_000,
  });

  // Risk distribution
  const { data: riskData } = useQuery({
    queryKey: ['risks', filters],
    queryFn: () => apiService.getRisks(filters),
    staleTime: 30_000,
  });

  const kpis = data?.kpis;
  const mom = data?.mom || [];

  const getMoM = (metric: string) => mom.find((m) => m.metric === metric);
  const attendMoM = getMoM('Attendance %');
  const partMoM = getMoM('Participation %');
  const evidMoM = getMoM('Evidence Submission %');

  // Build risk pie data
  const riskDist = riskData?.distribution?.attendance;
  const riskPieData = riskDist
    ? Object.entries(riskDist).map(([name, value]) => ({ name, value: value as number }))
    : [];

  return (
    <div style={{ padding: '28px 32px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <PageHeader
          title="Program Dashboard"
          subtitle="Real-time PBL implementation metrics across all schools"
        />
        <GlobalFilters />
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        <KPICard
          label="Total Schools"
          value={kpis?.totalSchools ?? '–'}
          icon={<School size={18} />}
          accentColor="#6366f1"
          loading={isLoading}
          subtitle="Unique school codes"
        />
        <KPICard
          label="Participating Schools"
          value={kpis?.participatingSchools ?? '–'}
          icon={<CheckSquare size={18} />}
          accentColor="#22c55e"
          loading={isLoading}
          subtitle={kpis ? `${kpis.totalSchools - kpis.participatingSchools} not active` : undefined}
        />
        <KPICard
          label="Participation %"
          value={kpis ? `${kpis.participationPct}%` : '–'}
          icon={<TrendingUp size={18} />}
          accentColor="#22c55e"
          loading={isLoading}
          delta={partMoM?.delta}
          direction={partMoM?.direction}
        />
        <KPICard
          label="Attendance %"
          value={kpis ? `${kpis.attendancePct}%` : '–'}
          icon={<Users size={18} />}
          accentColor="#818cf8"
          loading={isLoading}
          delta={attendMoM?.delta}
          direction={attendMoM?.direction}
        />
        <KPICard
          label="Evidence Submission %"
          value={kpis ? `${kpis.evidencePct}%` : '–'}
          icon={<Image size={18} />}
          accentColor="#f97316"
          loading={isLoading}
          delta={evidMoM?.delta}
          direction={evidMoM?.direction}
        />
        <KPICard
          label="Total Enrollment"
          value={kpis?.totalEnrollment?.toLocaleString() ?? '–'}
          icon={<BookOpen size={18} />}
          accentColor="#06b6d4"
          loading={isLoading}
          subtitle="Students enrolled"
        />
        <KPICard
          label="Total Attendance"
          value={kpis?.totalAttendance?.toLocaleString() ?? '–'}
          icon={<Users size={18} />}
          accentColor="#a855f7"
          loading={isLoading}
          subtitle="Students attended"
        />
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 16 }}>
        {!trendLoading && trendData && (
          <TrendChart data={trendData} title="Monthly Trend — Attendance, Participation & Evidence" />
        )}
        {riskPieData.length > 0 && (
          <RiskPieChart data={riskPieData} title="Attendance Risk Distribution" />
        )}
      </div>

      {/* MoM Summary */}
      {mom.length > 0 && (
        <div className="card p-5" style={{ marginTop: 8 }}>
          <p style={{ margin: '0 0 14px', fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>
            Month-over-Month Changes
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {mom.map((m) => (
              <div key={m.metric} style={{ padding: '14px 16px', background: '#172033', borderRadius: 8, border: '1px solid #1e293b' }}>
                <p style={{ margin: '0 0 6px', fontSize: 12, color: '#64748b', fontWeight: 500 }}>{m.metric}</p>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <span style={{ fontSize: 20, fontWeight: 700, color: '#f1f5f9' }}>{m.current}%</span>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: m.direction === 'up' ? '#4ade80' : m.direction === 'down' ? '#f87171' : '#94a3b8',
                    }}
                  >
                    {m.direction === 'up' ? '▲' : m.direction === 'down' ? '▼' : '●'} {m.delta > 0 ? '+' : ''}{m.delta.toFixed(1)}%
                  </span>
                </div>
                <p style={{ margin: '4px 0 0', fontSize: 11, color: '#475569' }}>
                  Previous: {m.previous}%
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
