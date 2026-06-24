/**
 * DETERMINISTIC RISK ENGINE
 * Never uses AI. Pure functions based on metric thresholds.
 * Thresholds: >= 75 → On Track | >= 60 → Behind | >= 35 → At Risk | else → Critical
 */

export type RiskStatus = 'On Track' | 'Behind' | 'At Risk' | 'Critical';

export interface RiskColor {
  bg: string;
  text: string;
  label: RiskStatus;
}

/**
 * Classify a single numeric metric into a risk status.
 */
export function classifyRisk(metric: number): RiskStatus {
  if (metric >= 75) return 'On Track';
  if (metric >= 60) return 'Behind';
  if (metric >= 35) return 'At Risk';
  return 'Critical';
}

/**
 * Classify overall risk for a school/district/block using
 * the worst-case metric (most conservative).
 */
export function classifyOverallRisk(
  attendanceRate: number,
  participationRate: number,
  evidenceRate: number
): RiskStatus {
  const rates = [attendanceRate, participationRate, evidenceRate];
  const minRate = Math.min(...rates);
  return classifyRisk(minRate);
}

/**
 * Returns a numeric severity score for sorting (lower = worse).
 */
export function riskSeverity(status: RiskStatus): number {
  switch (status) {
    case 'On Track': return 4;
    case 'Behind':   return 3;
    case 'At Risk':  return 2;
    case 'Critical': return 1;
    default:         return 0;
  }
}

/**
 * Distribution summary across an array of risk statuses.
 */
export function riskDistribution(statuses: RiskStatus[]): Record<RiskStatus, number> {
  const dist: Record<RiskStatus, number> = {
    'On Track': 0,
    'Behind': 0,
    'At Risk': 0,
    'Critical': 0,
  };
  for (const s of statuses) {
    dist[s] = (dist[s] || 0) + 1;
  }
  return dist;
}
