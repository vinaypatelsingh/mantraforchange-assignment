import React, { useState } from 'react';
import { RiskBadge } from '../RiskBadge';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface Column<T> {
  key: keyof T | string;
  label: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  align?: 'left' | 'right' | 'center';
}

interface PerformanceTableProps<T extends Record<string, unknown>> {
  columns: Column<T>[];
  data: T[];
  keyField: string;
  maxRows?: number;
}

export function PerformanceTable<T extends Record<string, unknown>>({
  columns,
  data,
  keyField,
  maxRows = 50,
}: PerformanceTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const sorted = [...data].sort((a, b) => {
    if (!sortKey) return 0;
    const aVal = a[sortKey];
    const bVal = b[sortKey];
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
    }
    const aStr = String(aVal ?? '');
    const bStr = String(bVal ?? '');
    return sortDir === 'asc' ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
  });

  const displayed = sorted.slice(0, maxRows);

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #1e293b' }}>
            {columns.map((col) => (
              <th
                key={col.label}
                onClick={col.sortable !== false ? () => handleSort(col.key as string) : undefined}
                style={{
                  padding: '10px 14px',
                  textAlign: col.align || 'left',
                  color: '#64748b',
                  fontWeight: 600,
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  cursor: col.sortable !== false ? 'pointer' : 'default',
                  userSelect: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  {col.label}
                  {col.sortable !== false && sortKey === col.key && (
                    sortDir === 'desc' ? <ChevronDown size={12} /> : <ChevronUp size={12} />
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {displayed.map((row, i) => (
            <tr
              key={String(row[keyField]) + i}
              style={{
                borderBottom: '1px solid #1e293b',
                transition: 'background 0.1s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(99,102,241,0.04)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              {columns.map((col) => (
                <td
                  key={col.label}
                  style={{
                    padding: '10px 14px',
                    color: '#cbd5e1',
                    textAlign: col.align || 'left',
                  }}
                >
                  {col.render
                    ? col.render(row)
                    : String(row[col.key as string] ?? '–')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 && (
        <div style={{ textAlign: 'center', padding: '32px', color: '#475569', fontSize: 14 }}>
          No data available for the selected filters.
        </div>
      )}
    </div>
  );
}
