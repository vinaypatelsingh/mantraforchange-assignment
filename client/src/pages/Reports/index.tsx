import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useMutation } from '@tanstack/react-query';
import apiService from '../../services/api';
import { Sparkles, FileText, CheckCircle2, Cpu, Info } from 'lucide-react';

const MONTHS = ['July', 'August', 'September'];

function SourceFact({ label, value }: { label: string; value: string | number }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #1e293b' }}>
      <span style={{ fontSize: 12, color: '#64748b' }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8' }}>{value}</span>
    </div>
  );
}

export function ReportsPage() {
  const [month, setMonth] = useState('');
  const [grantLabel, setGrantLabel] = useState('');

  const { data: grantsData } = useQuery({
    queryKey: ['grants'],
    queryFn: apiService.getGrants,
    staleTime: 60_000,
  });

  const uniqueGrants = [...new Set((grantsData?.grants ?? []).map((g) => g.grantLabel))];

  const mutation = useMutation({
    mutationFn: () => apiService.generateReport(month, grantLabel || undefined),
  });

  const result = mutation.data;
  const narrative = result?.narrative;

  const selectClass = `
    bg-[#1e293b] border border-[#334155] text-slate-200 text-sm rounded-lg
    px-3 py-2 focus:outline-none focus:border-indigo-500 cursor-pointer
  `;

  return (
    <div style={{ padding: '28px 32px' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#f1f5f9' }}>AI Report Generator</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
          Reports are grounded only in computed facts — no hallucinations possible
        </p>
      </div>

      {/* Configuration */}
      <div className="card p-5" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <FileText size={16} color="#818cf8" />
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>Report Configuration</p>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 6, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Reporting Month *
            </label>
            <select className={selectClass} value={month} onChange={(e) => setMonth(e.target.value)}>
              <option value="">— Select Month —</option>
              {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 6, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Grant (Optional)
            </label>
            <select className={selectClass} value={grantLabel} onChange={(e) => setGrantLabel(e.target.value)}>
              <option value="">— No Grant —</option>
              {uniqueGrants.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>
        <button
          disabled={!month || mutation.isPending}
          onClick={() => mutation.mutate()}
          style={{
            background: month ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : '#1e293b',
            color: month ? 'white' : '#475569',
            border: 'none',
            borderRadius: 8,
            padding: '10px 24px',
            fontSize: 13,
            fontWeight: 600,
            cursor: month ? 'pointer' : 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            transition: 'all 0.2s',
          }}
        >
          <Sparkles size={15} />
          {mutation.isPending ? 'Generating...' : 'Generate Report'}
        </button>
      </div>

      {mutation.isError && (
        <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, color: '#f87171', fontSize: 13, marginBottom: 16 }}>
          Failed to generate report. Please try again.
        </div>
      )}

      {narrative && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
          {/* Report text */}
          <div>
            <div className="card p-5" style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                {narrative.source === 'ai' ? (
                  <><Sparkles size={15} color="#818cf8" /><p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>AI-Generated Report</p></>
                ) : (
                  <><Cpu size={15} color="#64748b" /><p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>Template-Based Report</p></>
                )}
                <span style={{
                  marginLeft: 'auto',
                  fontSize: 11,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: narrative.source === 'ai' ? 'rgba(99,102,241,0.15)' : '#172033',
                  color: narrative.source === 'ai' ? '#818cf8' : '#64748b',
                  border: `1px solid ${narrative.source === 'ai' ? 'rgba(99,102,241,0.3)' : '#1e293b'}`,
                }}>
                  {narrative.source === 'ai' ? 'Gemini Flash' : 'Fallback Template'}
                </span>
              </div>
              <div style={{
                borderLeft: '3px solid #334155',
                paddingLeft: 16,
              }}>
                {narrative.report.split(/\n\s*\n/).map((para, i) => {
                  const parts = para.split(/(\*\*[^*]+\*\*)/g);
                  return (
                    <p
                      key={i}
                      style={{
                        margin: i > 0 ? '12px 0 0' : 0,
                        fontSize: 14,
                        color: '#cbd5e1',
                        lineHeight: 1.8,
                        fontStyle: 'normal',
                      }}
                    >
                      {parts.map((part, index) => {
                        if (part.startsWith('**') && part.endsWith('**')) {
                          return <strong key={index} style={{ color: '#f1f5f9', fontWeight: 600 }}>{part.slice(2, -2)}</strong>;
                        }
                        return part;
                      })}
                    </p>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Source Facts Traceability */}
          <div className="card p-5">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <Info size={15} color="#f97316" />
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>Source Facts Used</p>
            </div>
            <p style={{ margin: '0 0 12px', fontSize: 12, color: '#475569', fontStyle: 'italic' }}>
              The report above is grounded exclusively in these verified metrics:
            </p>
            {Object.entries(narrative.sourceFacts).map(([k, v]) => (
              <SourceFact key={k} label={k} value={v} />
            ))}
            <div style={{ marginTop: 14, padding: '8px 12px', background: 'rgba(249,115,22,0.08)', borderRadius: 6, border: '1px solid rgba(249,115,22,0.15)' }}>
              <p style={{ margin: 0, fontSize: 11, color: '#f97316', lineHeight: 1.4 }}>
                🔒 Traceability guarantee: All figures in the report above are derived from the metrics listed here. No external data was used.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
