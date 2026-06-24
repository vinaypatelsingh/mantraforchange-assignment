import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

// ─── Types ──────────────────────────────────────────────────────────────────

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
  riskStatus: string;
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
  riskStatus: string;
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

export interface Grant {
  _id: string;
  grantLabel: string;
  reportingMonth: string;
  allocatedBudget: number;
  utilizedBudget: number;
  utilizationPct: number;
  milestonesCompleted: number;
  milestonesPending: number;
  outcomes: string[];
  risks: string[];
}

export interface EvidenceAsset {
  _id: string;
  grantLabel: string;
  reportingMonth: string;
  imageName: string;
  imagePath: string;
  mediaType: string;
  description: string;
}

export interface FilterOptions {
  months: string[];
  districts: string[];
  blocks: string[];
  grades: string[];
  subjects: string[];
}

export interface Filters {
  month?: string;
  district?: string;
  block?: string;
  grade?: string;
  subject?: string;
}

export interface RiskSchool {
  schoolCode: string;
  schoolName: string;
  district: string;
  block: string;
  month: string;
  attendanceRate: number;
  attendanceRisk: string;
  participationRisk: string;
  evidenceRisk: string;
  overallRisk: string;
}

// ─── API calls ──────────────────────────────────────────────────────────────

export const apiService = {
  getFilterOptions: (): Promise<FilterOptions> =>
    api.get('/filters').then((r) => r.data),

  getDashboard: (filters: Filters): Promise<{ kpis: DashboardKPIs; mom: MonthOverMonth[] }> =>
    api.get('/dashboard', { params: filters }).then((r) => r.data),

  getDashboardSummary: (
    filters: Filters
  ): Promise<{
    kpis: DashboardKPIs;
    mom: MonthOverMonth[];
    summary: ProgramSummary;
    actions: RecommendedAction[];
    districtStats: DistrictStats[];
    blockStats: BlockStats[];
  }> => api.get('/dashboard/summary', { params: filters }).then((r) => r.data),

  getDistricts: (filters: Filters): Promise<{ districts: DistrictStats[] }> =>
    api.get('/districts', { params: filters }).then((r) => r.data),

  getBlocks: (filters: Filters): Promise<{ blocks: BlockStats[] }> =>
    api.get('/blocks', { params: filters }).then((r) => r.data),

  getRisks: (
    filters: Filters
  ): Promise<{
    distribution: Record<string, Record<string, number>>;
    schoolRisks: RiskSchool[];
    totalRecords: number;
  }> => api.get('/risks', { params: filters }).then((r) => r.data),

  getGrants: (): Promise<{ grants: Grant[] }> =>
    api.get('/grants').then((r) => r.data),

  getGrantByLabel: (
    label: string,
    month: string
  ): Promise<{ grant: Grant; evidenceAssets: EvidenceAsset[] }> =>
    api.get('/grants/lookup', { params: { label, month } }).then((r) => r.data),

  getActions: (filters: Filters): Promise<{ actions: RecommendedAction[] }> =>
    api.get('/actions', { params: filters }).then((r) => r.data),

  generateReport: (
    month: string,
    grantLabel?: string,
    district?: string
  ): Promise<{
    narrative: { report: string; source: 'ai' | 'template'; sourceFacts: Record<string, string | number> };
    kpis: DashboardKPIs;
  }> =>
    api.post('/reports/generate', { month, grantLabel, district }).then((r) => r.data),

  importCSV: (file: File, month?: string): Promise<{ success: boolean; recordsImported: number }> => {
    const formData = new FormData();
    formData.append('file', file);
    if (month) formData.append('month', month);
    return api.post('/import-csv', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data);
  },
};

export default apiService;
