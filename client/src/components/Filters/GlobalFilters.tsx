import React from 'react';
import { useQuery } from '@tanstack/react-query';
import apiService from '../../services/api';
import type { Filters } from '../../services/api';
import { useFilters } from '../../hooks/useFilters';

interface GlobalFiltersProps {
  showGradeSubject?: boolean;
}

export function GlobalFilters({ showGradeSubject = true }: GlobalFiltersProps) {
  const { filters, setFilter, resetFilters } = useFilters();

  const { data: opts } = useQuery({
    queryKey: ['filter-options'],
    queryFn: apiService.getFilterOptions,
    staleTime: 60_000,
  });

  const selectClass = `
    bg-[#1e293b] border border-[#334155] text-slate-200 text-sm rounded-lg
    px-3 py-2 cursor-pointer focus:outline-none focus:border-indigo-500
    transition-colors hover:border-[#475569]
  `;

  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
      <Select
        label="Month"
        value={filters.month || ''}
        onChange={(v) => setFilter('month', v)}
        options={opts?.months || []}
        className={selectClass}
      />
      <Select
        label="District"
        value={filters.district || ''}
        onChange={(v) => setFilter('district', v)}
        options={opts?.districts || []}
        className={selectClass}
      />
      <Select
        label="Block"
        value={filters.block || ''}
        onChange={(v) => setFilter('block', v)}
        options={opts?.blocks || []}
        className={selectClass}
      />
      {showGradeSubject && (
        <>
          <Select
            label="Grade"
            value={filters.grade || ''}
            onChange={(v) => setFilter('grade', v)}
            options={opts?.grades || []}
            className={selectClass}
          />
          <Select
            label="Subject"
            value={filters.subject || ''}
            onChange={(v) => setFilter('subject', v)}
            options={opts?.subjects || []}
            className={selectClass}
          />
        </>
      )}
      {Object.keys(filters).length > 0 && (
        <button
          onClick={resetFilters}
          style={{
            background: 'transparent',
            border: '1px solid #334155',
            color: '#94a3b8',
            borderRadius: 8,
            padding: '8px 14px',
            fontSize: 13,
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => { (e.target as HTMLElement).style.borderColor = '#ef4444'; (e.target as HTMLElement).style.color = '#f87171'; }}
          onMouseLeave={(e) => { (e.target as HTMLElement).style.borderColor = '#334155'; (e.target as HTMLElement).style.color = '#94a3b8'; }}
        >
          Clear Filters
        </button>
      )}
    </div>
  );
}

function Select({ label, value, onChange, options, className }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  className: string;
}) {
  return (
    <select className={className} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">All {label}s</option>
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  );
}
