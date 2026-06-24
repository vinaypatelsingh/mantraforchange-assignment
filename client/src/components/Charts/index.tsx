import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell,
} from 'recharts';

// ─── Trend Line Chart ────────────────────────────────────────────────────────

interface TrendDataPoint {
  month: string;
  attendance?: number;
  participation?: number;
  evidence?: number;
}

interface TrendChartProps {
  data: TrendDataPoint[];
  title?: string;
}

const COLORS = {
  attendance: '#6366f1',
  participation: '#22c55e',
  evidence: '#f97316',
};

export function TrendChart({ data, title }: TrendChartProps) {
  return (
    <div className="card p-5" style={{ height: 300 }}>
      {title && (
        <p style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>{title}</p>
      )}
      <ResponsiveContainer width="100%" height="85%">
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#1e293b' }} />
          <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#1e293b' }} unit="%" />
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#94a3b8' }}
            itemStyle={{ color: '#e2e8f0' }}
            formatter={(v) => [`${Number(v).toFixed(1)}%`]}
          />
          <Legend
            wrapperStyle={{ fontSize: 12, color: '#94a3b8' }}
          />
          {data[0]?.attendance !== undefined && (
            <Line type="monotone" dataKey="attendance" name="Attendance" stroke={COLORS.attendance} strokeWidth={2} dot={{ fill: COLORS.attendance, r: 4 }} activeDot={{ r: 6 }} />
          )}
          {data[0]?.participation !== undefined && (
            <Line type="monotone" dataKey="participation" name="Participation" stroke={COLORS.participation} strokeWidth={2} dot={{ fill: COLORS.participation, r: 4 }} />
          )}
          {data[0]?.evidence !== undefined && (
            <Line type="monotone" dataKey="evidence" name="Evidence" stroke={COLORS.evidence} strokeWidth={2} dot={{ fill: COLORS.evidence, r: 4 }} />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Bar Chart ───────────────────────────────────────────────────────────────

interface BarDataPoint {
  name: string;
  attendance: number;
  participation: number;
  evidence: number;
}

interface RankingBarChartProps {
  data: BarDataPoint[];
  title?: string;
  orientation?: 'horizontal' | 'vertical';
}

export function RankingBarChart({ data, title, orientation = 'vertical' }: RankingBarChartProps) {
  const sliced = data.slice(0, 8);
  const isHorizontal = orientation === 'horizontal';

  return (
    <div className="card p-5" style={{ height: isHorizontal ? 420 : 320 }}>
      {title && (
        <p style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>{title}</p>
      )}
      <ResponsiveContainer width="100%" height="88%">
        <BarChart
          data={sliced}
          layout={isHorizontal ? 'vertical' : 'horizontal'}
          margin={{ top: 5, right: 20, left: isHorizontal ? 10 : 0, bottom: 5 }}
          barGap={3}
          barCategoryGap={15}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          {isHorizontal ? (
            <>
              <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} unit="%" axisLine={{ stroke: '#1e293b' }} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} width={140} axisLine={{ stroke: '#1e293b' }} />
            </>
          ) : (
            <>
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={{ stroke: '#1e293b' }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} unit="%" axisLine={{ stroke: '#1e293b' }} />
            </>
          )}
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
            formatter={(v) => [`${Number(v).toFixed(1)}%`]}
            labelStyle={{ color: '#94a3b8' }}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8', paddingTop: 10 }} />
          <Bar dataKey="attendance" name="Attendance" fill={COLORS.attendance} radius={isHorizontal ? [0, 3, 3, 0] : [3, 3, 0, 0]} />
          <Bar dataKey="participation" name="Participation" fill={COLORS.participation} radius={isHorizontal ? [0, 3, 3, 0] : [3, 3, 0, 0]} />
          <Bar dataKey="evidence" name="Evidence" fill={COLORS.evidence} radius={isHorizontal ? [0, 3, 3, 0] : [3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Risk Pie Chart ───────────────────────────────────────────────────────────

const RISK_COLORS: Record<string, string> = {
  'On Track': '#22c55e',
  'Behind': '#eab308',
  'At Risk': '#f97316',
  'Critical': '#ef4444',
};

interface RiskPieChartProps {
  data: Array<{ name: string; value: number }>;
  title?: string;
}

export function RiskPieChart({ data, title }: RiskPieChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="card p-5" style={{ height: 300 }}>
      {title && (
        <p style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>{title}</p>
      )}
      <ResponsiveContainer width="100%" height="85%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius={52}
            outerRadius={80}
            paddingAngle={3}
            dataKey="value"
            label={false}
            labelLine={false}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={RISK_COLORS[entry.name] || '#64748b'} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#94a3b8' }}
            formatter={(value: number, name: string) => [
              <span style={{ color: RISK_COLORS[name] || '#e2e8f0', fontWeight: 600 }}>{value.toLocaleString()}</span>,
              <span style={{ color: '#94a3b8' }}>{name}</span>,
            ]}
          />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 11, paddingTop: 6 }}
            formatter={(value, entry) => (
              <span style={{ color: '#cbd5e1' }}>
                <span style={{ color: RISK_COLORS[value] || '#94a3b8', fontWeight: 600 }}>{value}</span>
                <span style={{ color: '#64748b', marginLeft: 4 }}>
                  {/* @ts-ignore */}
                  ({(entry?.payload as any)?.value?.toLocaleString?.() ?? ''})
                </span>
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
      {/* Total label in donut center via absolute positioning */}
      <div style={{
        position: 'relative',
        marginTop: -168,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9' }}>{total.toLocaleString()}</div>
          <div style={{ fontSize: 10, color: '#64748b', marginTop: 2 }}>Total</div>
        </div>
      </div>
    </div>
  );
}
