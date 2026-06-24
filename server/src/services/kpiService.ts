import { ISchoolResponse } from '../models/SchoolResponse';
import { classifyRisk, classifyOverallRisk, RiskStatus, riskDistribution } from './riskEngine';

export interface DashboardKPIs {
  totalSchools: number;
  participatingSchools: number;
  participationPct: number;
  evidenceSchools: number;
  evidencePct: number;
  totalEnrollment: number;
  totalAttendance: number;
  attendancePct: number;
}

export interface MonthOverMonth {
  metric: string;
  current: number;
  previous: number;
  delta: number;
  direction: 'up' | 'down' | 'same';
}

export interface DistrictStats {
  district: string;
  totalSchools: number;
  participatingSchools: number;
  participationPct: number;
  evidencePct: number;
  totalEnrollment: number;
  totalAttendance: number;
  attendancePct: number;
  riskStatus: RiskStatus;
}

export interface BlockStats {
  block: string;
  district: string;
  totalSchools: number;
  participatingSchools: number;
  participationPct: number;
  evidencePct: number;
  totalEnrollment: number;
  totalAttendance: number;
  attendancePct: number;
  riskStatus: RiskStatus;
}

export interface ProgramSummary {
  achievements: string[];
  risks: string[];
  priorityAreas: string[];
  discussionPoints: string[];
}

export interface RecommendedAction {
  action: string;
  priority: 'High' | 'Medium' | 'Low';
  owner: string;
  dueDate: string;
  status: 'Open';
  linkedMetric: string;
}

// ─── Core KPI computation ────────────────────────────────────────────────────

export function computeDashboardKPIs(records: ISchoolResponse[]): DashboardKPIs {
  const uniqueSchools = new Set(records.map((r) => r.schoolCode));
  const totalSchools = uniqueSchools.size;

  // Participating: at least one record for that school has participationStatus true
  const participatingSchoolCodes = new Set(
    records.filter((r) => r.participationStatus).map((r) => r.schoolCode)
  );
  const participatingSchools = participatingSchoolCodes.size;

  const evidenceSchoolCodes = new Set(
    records.filter((r) => r.evidenceSubmitted).map((r) => r.schoolCode)
  );
  const evidenceSchools = evidenceSchoolCodes.size;

  const totalEnrollment = records.reduce((sum, r) => sum + (r.enrolledStudents || 0), 0);
  const totalAttendance = records.reduce((sum, r) => sum + (r.attendedStudents || 0), 0);

  const participationPct = totalSchools > 0 ? round((participatingSchools / totalSchools) * 100) : 0;
  const evidencePct = totalSchools > 0 ? round((evidenceSchools / totalSchools) * 100) : 0;
  const attendancePct = totalEnrollment > 0 ? round((totalAttendance / totalEnrollment) * 100) : 0;

  return {
    totalSchools,
    participatingSchools,
    participationPct,
    evidenceSchools,
    evidencePct,
    totalEnrollment,
    totalAttendance,
    attendancePct,
  };
}

// ─── Month-over-month ─────────────────────────────────────────────────────────

export function computeMonthOverMonth(
  currentKPIs: DashboardKPIs,
  previousKPIs: DashboardKPIs | null
): MonthOverMonth[] {
  const metrics = [
    { metric: 'Participation %', currentVal: currentKPIs.participationPct, prevVal: previousKPIs?.participationPct ?? null },
    { metric: 'Attendance %', currentVal: currentKPIs.attendancePct, prevVal: previousKPIs?.attendancePct ?? null },
    { metric: 'Evidence Submission %', currentVal: currentKPIs.evidencePct, prevVal: previousKPIs?.evidencePct ?? null },
  ];

  return metrics.map(({ metric, currentVal, prevVal }) => {
    const delta = prevVal !== null ? round(currentVal - prevVal) : 0;
    return {
      metric,
      current: currentVal,
      previous: prevVal ?? currentVal,
      delta,
      direction: delta > 0 ? 'up' : delta < 0 ? 'down' : 'same',
    };
  });
}

// ─── District aggregation ─────────────────────────────────────────────────────

export function aggregateByDistrict(records: ISchoolResponse[]): DistrictStats[] {
  const districtMap = new Map<string, ISchoolResponse[]>();
  for (const r of records) {
    const arr = districtMap.get(r.district) || [];
    arr.push(r);
    districtMap.set(r.district, arr);
  }

  const result: DistrictStats[] = [];
  districtMap.forEach((recs, district) => {
    const stats = computeDistrictStats(district, recs);
    result.push(stats);
  });

  return result.sort((a, b) => b.attendancePct - a.attendancePct);
}

function computeDistrictStats(district: string, records: ISchoolResponse[]): DistrictStats {
  const uniqueSchools = new Set(records.map((r) => r.schoolCode));
  const totalSchools = uniqueSchools.size;
  const participatingSchools = new Set(
    records.filter((r) => r.participationStatus).map((r) => r.schoolCode)
  ).size;
  const evidenceSchools = new Set(
    records.filter((r) => r.evidenceSubmitted).map((r) => r.schoolCode)
  ).size;
  const totalEnrollment = records.reduce((s, r) => s + r.enrolledStudents, 0);
  const totalAttendance = records.reduce((s, r) => s + r.attendedStudents, 0);
  const participationPct = totalSchools > 0 ? round((participatingSchools / totalSchools) * 100) : 0;
  const evidencePct = totalSchools > 0 ? round((evidenceSchools / totalSchools) * 100) : 0;
  const attendancePct = totalEnrollment > 0 ? round((totalAttendance / totalEnrollment) * 100) : 0;
  const riskStatus = classifyOverallRisk(attendancePct, participationPct, evidencePct);
  return { district, totalSchools, participatingSchools, participationPct, evidencePct, totalEnrollment, totalAttendance, attendancePct, riskStatus };
}

// ─── Block aggregation ────────────────────────────────────────────────────────

export function aggregateByBlock(records: ISchoolResponse[]): BlockStats[] {
  const blockMap = new Map<string, ISchoolResponse[]>();
  for (const r of records) {
    const key = `${r.district}__${r.block}`;
    const arr = blockMap.get(key) || [];
    arr.push(r);
    blockMap.set(key, arr);
  }

  const result: BlockStats[] = [];
  blockMap.forEach((recs, key) => {
    const [district, block] = key.split('__');
    const uniqueSchools = new Set(recs.map((r) => r.schoolCode));
    const totalSchools = uniqueSchools.size;
    const participatingSchools = new Set(
      recs.filter((r) => r.participationStatus).map((r) => r.schoolCode)
    ).size;
    const evidenceSchools = new Set(
      recs.filter((r) => r.evidenceSubmitted).map((r) => r.schoolCode)
    ).size;
    const totalEnrollment = recs.reduce((s, r) => s + r.enrolledStudents, 0);
    const totalAttendance = recs.reduce((s, r) => s + r.attendedStudents, 0);
    const participationPct = totalSchools > 0 ? round((participatingSchools / totalSchools) * 100) : 0;
    const evidencePct = totalSchools > 0 ? round((evidenceSchools / totalSchools) * 100) : 0;
    const attendancePct = totalEnrollment > 0 ? round((totalAttendance / totalEnrollment) * 100) : 0;
    const riskStatus = classifyOverallRisk(attendancePct, participationPct, evidencePct);
    result.push({ block, district, totalSchools, participatingSchools, participationPct, evidencePct, totalEnrollment, totalAttendance, attendancePct, riskStatus });
  });

  return result.sort((a, b) => b.attendancePct - a.attendancePct);
}

// ─── Risk distribution ────────────────────────────────────────────────────────

export function computeRiskDistribution(records: ISchoolResponse[]) {
  const statuses = records.map((r) => classifyRisk(r.attendanceRate)) as RiskStatus[];
  return riskDistribution(statuses);
}

// ─── Program Summary ──────────────────────────────────────────────────────────

export function generateProgramSummary(
  currentKPIs: DashboardKPIs,
  mom: MonthOverMonth[],
  districtStats: DistrictStats[],
  blockStats: BlockStats[]
): ProgramSummary {
  const achievements: string[] = [];
  const risks: string[] = [];
  const priorityAreas: string[] = [];
  const discussionPoints: string[] = [];

  // Achievements from MoM
  for (const m of mom) {
    if (m.direction === 'up' && m.delta > 0) {
      achievements.push(`${m.metric} improved by ${m.delta.toFixed(1)}% (${m.previous}% → ${m.current}%)`);
    }
  }
  if (currentKPIs.attendancePct >= 75) {
    achievements.push(`Overall attendance is On Track at ${currentKPIs.attendancePct}%`);
  }
  if (currentKPIs.participationPct >= 75) {
    achievements.push(`Participation rate reached ${currentKPIs.participationPct}% (On Track)`);
  }

  // Risks from MoM decline
  for (const m of mom) {
    if (m.direction === 'down') {
      risks.push(`${m.metric} declined by ${Math.abs(m.delta).toFixed(1)}% (${m.previous}% → ${m.current}%)`);
    }
  }
  const criticalBlocks = blockStats.filter((b) => b.riskStatus === 'Critical');
  for (const b of criticalBlocks) {
    risks.push(`Block "${b.block}" (${b.district}) is Critical with attendance at ${b.attendancePct}%`);
  }
  const atRiskDistricts = districtStats.filter((d) => ['At Risk', 'Critical'].includes(d.riskStatus));
  for (const d of atRiskDistricts) {
    risks.push(`District "${d.district}" is ${d.riskStatus} (Attendance: ${d.attendancePct}%)`);
  }

  // Priority areas
  const bottomDistricts = [...districtStats].sort((a, b) => a.attendancePct - b.attendancePct).slice(0, 3);
  for (const d of bottomDistricts) {
    priorityAreas.push(`${d.district} – Attendance ${d.attendancePct}%, Evidence ${d.evidencePct}%`);
  }

  // Discussion points
  if (currentKPIs.evidencePct < 70) {
    discussionPoints.push('Evidence submission rate is below 70% — investigate barriers to submission');
  }
  if (currentKPIs.participationPct < 70) {
    discussionPoints.push('Participation rate requires attention — identify non-participating schools');
  }
  discussionPoints.push('Review block-level attendance trends for early intervention');
  discussionPoints.push('Align program support resources with high-risk districts');

  return { achievements, risks, priorityAreas, discussionPoints };
}

// ─── Recommended Actions ─────────────────────────────────────────────────────

export function generateRecommendedActions(
  kpis: DashboardKPIs,
  districtStats: DistrictStats[],
  blockStats: BlockStats[]
): RecommendedAction[] {
  const actions: RecommendedAction[] = [];
  const dueDate14 = getDueDate(14);
  const dueDate7 = getDueDate(7);
  const dueDate30 = getDueDate(30);

  const worstBlock = blockStats.sort((a, b) => a.attendancePct - b.attendancePct)[0];
  if (worstBlock) {
    actions.push({
      action: `Conduct attendance drive in Block "${worstBlock.block}" (currently at ${worstBlock.attendancePct}%)`,
      priority: 'High',
      owner: 'Program Manager',
      dueDate: dueDate7,
      status: 'Open',
      linkedMetric: 'Attendance %',
    });
  }

  if (kpis.evidencePct < 75) {
    actions.push({
      action: `Increase evidence submissions — current rate is ${kpis.evidencePct}%, target is 75%`,
      priority: 'High',
      owner: 'Field Coordinators',
      dueDate: dueDate14,
      status: 'Open',
      linkedMetric: 'Evidence Submission %',
    });
  }

  if (kpis.participationPct < 75) {
    actions.push({
      action: `Follow up with non-participating schools — ${kpis.totalSchools - kpis.participatingSchools} schools not yet active`,
      priority: 'High',
      owner: 'District Leads',
      dueDate: dueDate14,
      status: 'Open',
      linkedMetric: 'Participation %',
    });
  }

  const worstDistrict = districtStats.sort((a, b) => a.attendancePct - b.attendancePct)[0];
  if (worstDistrict) {
    actions.push({
      action: `Schedule district review meeting for "${worstDistrict.district}" (Attendance: ${worstDistrict.attendancePct}%)`,
      priority: 'Medium',
      owner: 'Program Director',
      dueDate: dueDate30,
      status: 'Open',
      linkedMetric: 'District Attendance %',
    });
  }

  actions.push({
    action: 'Compile and share monthly progress report with all stakeholders',
    priority: 'Low',
    owner: 'Program Manager',
    dueDate: dueDate30,
    status: 'Open',
    linkedMetric: 'Overall KPIs',
  });

  return actions.slice(0, 5);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function round(val: number, decimals = 1): number {
  return Math.round(val * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

function getDueDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split('T')[0];
}
