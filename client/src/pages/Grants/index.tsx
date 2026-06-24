import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import apiService from '../../services/api';
import { BookOpen, DollarSign, CheckCircle2, Clock, AlertTriangle, Image } from 'lucide-react';
import type { Grant } from '../../services/api';

function ProgressBar({ value, color }: { value: number; color: string }) {
  return (
    <div style={{ height: 6, background: '#1e293b', borderRadius: 3, overflow: 'hidden', marginTop: 6 }}>
      <div
        style={{
          height: '100%',
          width: `${Math.min(value, 100)}%`,
          background: color,
          borderRadius: 3,
          transition: 'width 0.6s ease',
        }}
      />
    </div>
  );
}

function StatBox({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div style={{ padding: '14px 16px', background: '#172033', borderRadius: 8, border: '1px solid #1e293b' }}>
      <p style={{ margin: '0 0 6px', fontSize: 11, color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</p>
      <p style={{ margin: 0, fontSize: 22, fontWeight: 700, color: color || '#f1f5f9' }}>{value}</p>
      {sub && <p style={{ margin: '4px 0 0', fontSize: 12, color: '#475569' }}>{sub}</p>}
    </div>
  );
}

export function GrantsPage() {
  const { data: grantsData } = useQuery({
    queryKey: ['grants'],
    queryFn: apiService.getGrants,
    staleTime: 60_000,
  });

  const grants = grantsData?.grants ?? [];
  const uniqueLabels = [...new Set(grants.map((g) => g.grantLabel))];
  const [selectedLabel, setSelectedLabel] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');

  const filteredMonths = grants
    .filter((g) => g.grantLabel === selectedLabel)
    .map((g) => g.reportingMonth);

  const { data: grantDetail, isLoading } = useQuery({
    queryKey: ['grant-detail', selectedLabel, selectedMonth],
    queryFn: () => apiService.getGrantByLabel(selectedLabel, selectedMonth),
    enabled: !!selectedLabel && !!selectedMonth,
    staleTime: 60_000,
  });

  const grant = grantDetail?.grant;
  const assets = grantDetail?.evidenceAssets ?? [];

  const selectClass = `
    bg-[#1e293b] border border-[#334155] text-slate-200 text-sm rounded-lg
    px-3 py-2 focus:outline-none focus:border-indigo-500 cursor-pointer
  `;

  return (
    <div style={{ padding: '28px 32px' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#f1f5f9' }}>Grant Reporting</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
          Budget utilization, milestones, outcomes, and evidence assets
        </p>
      </div>

      {/* Grant selector */}
      <div className="card p-5" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <BookOpen size={16} color="#818cf8" />
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>Select Grant & Period</p>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <select
            className={selectClass}
            value={selectedLabel}
            onChange={(e) => { setSelectedLabel(e.target.value); setSelectedMonth(''); }}
          >
            <option value="">— Select Grant —</option>
            {uniqueLabels.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          <select
            className={selectClass}
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            disabled={!selectedLabel}
          >
            <option value="">— Select Month —</option>
            {filteredMonths.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
      </div>

      {isLoading && (
        <div style={{ textAlign: 'center', padding: 48, color: '#475569' }}>Loading grant data...</div>
      )}

      {grant && (
        <>
          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
            <StatBox
              label="Allocated Budget"
              value={`₹${(grant.allocatedBudget / 100000).toFixed(1)}L`}
              sub="Total grant allocation"
            />
            <StatBox
              label="Utilized Budget"
              value={`₹${(grant.utilizedBudget / 100000).toFixed(1)}L`}
              sub={`${grant.utilizationPct}% utilized`}
              color="#818cf8"
            />
            <StatBox
              label="Milestones Completed"
              value={String(grant.milestonesCompleted)}
              sub={`${grant.milestonesPending} pending`}
              color="#4ade80"
            />
            <StatBox
              label="Utilization %"
              value={`${grant.utilizationPct}%`}
              sub={grant.utilizationPct >= 75 ? 'On Track' : grant.utilizationPct >= 60 ? 'Behind' : 'At Risk'}
              color={grant.utilizationPct >= 75 ? '#4ade80' : grant.utilizationPct >= 60 ? '#facc15' : '#f87171'}
            />
          </div>

          {/* Utilization bar */}
          <div className="card p-5" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8' }}>Budget Utilization</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#818cf8' }}>{grant.utilizationPct}%</span>
            </div>
            <ProgressBar value={grant.utilizationPct} color="linear-gradient(90deg, #6366f1, #818cf8)" />
          </div>

          {/* Outcomes & Risks */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div className="card p-5">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <CheckCircle2 size={15} color="#4ade80" />
                <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>Outcomes</p>
              </div>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                {grant.outcomes.map((o, i) => (
                  <li key={i} style={{ padding: '6px 0', borderBottom: i < grant.outcomes.length - 1 ? '1px solid #1e293b' : 'none', fontSize: 13, color: '#cbd5e1', display: 'flex', gap: 8 }}>
                    <span style={{ color: '#4ade80' }}>✓</span> {o}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <AlertTriangle size={15} color="#f87171" />
                <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>Risks</p>
              </div>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                {grant.risks.map((r, i) => (
                  <li key={i} style={{ padding: '6px 0', borderBottom: i < grant.risks.length - 1 ? '1px solid #1e293b' : 'none', fontSize: 13, color: '#cbd5e1', display: 'flex', gap: 8 }}>
                    <span style={{ color: '#f87171' }}>!</span> {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Evidence Assets */}
          {assets.length > 0 && (
            <div className="card p-5">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Image size={15} color="#818cf8" />
                <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>Evidence Assets ({assets.length})</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                {assets.map((asset) => (
                  <div key={asset._id} style={{ background: '#172033', border: '1px solid #1e293b', borderRadius: 8, padding: 12 }}>
                    <div style={{ height: 80, background: '#1e293b', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                      <Image size={24} color="#334155" />
                    </div>
                    <p style={{ margin: '0 0 4px', fontSize: 12, fontWeight: 600, color: '#94a3b8' }}>{asset.imageName}</p>
                    <p style={{ margin: 0, fontSize: 11, color: '#475569', lineHeight: 1.4 }}>{asset.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {!grant && !isLoading && selectedLabel && selectedMonth && (
        <div style={{ textAlign: 'center', padding: 48, color: '#475569' }}>
          No grant data found for selected filters.
        </div>
      )}
    </div>
  );
}
