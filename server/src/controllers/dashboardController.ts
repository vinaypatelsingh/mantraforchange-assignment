import { Request, Response } from 'express';
import SchoolResponse from '../models/SchoolResponse';
import {
  computeDashboardKPIs,
  computeMonthOverMonth,
  generateProgramSummary,
  aggregateByDistrict,
  aggregateByBlock,
  generateRecommendedActions,
} from '../services/kpiService';

const MONTH_ORDER = ['July', 'August', 'September'];

function buildFilter(query: Record<string, string | undefined>) {
  const filter: Record<string, unknown> = {};
  if (query.month) filter.month = query.month;
  if (query.district) filter.district = query.district;
  if (query.block) filter.block = query.block;
  if (query.grade) filter.grade = query.grade;
  if (query.subject) filter.subject = query.subject;
  return filter;
}

function getPreviousMonth(month: string): string | null {
  const idx = MONTH_ORDER.indexOf(month);
  return idx > 0 ? MONTH_ORDER[idx - 1] : null;
}

export async function getDashboard(req: Request, res: Response): Promise<void> {
  try {
    const filter = buildFilter(req.query as Record<string, string>);
    const records = await SchoolResponse.find(filter).lean();
    const kpis = computeDashboardKPIs(records as any);

    // Month-over-month
    let mom = null;
    if (req.query.month) {
      const prevMonth = getPreviousMonth(req.query.month as string);
      if (prevMonth) {
        const prevFilter = { ...filter, month: prevMonth };
        const prevRecords = await SchoolResponse.find(prevFilter).lean();
        const prevKPIs = computeDashboardKPIs(prevRecords as any);
        mom = computeMonthOverMonth(kpis, prevKPIs);
      } else {
        mom = computeMonthOverMonth(kpis, null);
      }
    }

    res.json({ kpis, mom, filter });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error';
    res.status(500).json({ error: message });
  }
}

export async function getDashboardSummary(req: Request, res: Response): Promise<void> {
  try {
    const filter = buildFilter(req.query as Record<string, string>);
    const records = await SchoolResponse.find(filter).lean();
    const kpis = computeDashboardKPIs(records as any);

    const districtStats = aggregateByDistrict(records as any);
    const blockStats = aggregateByBlock(records as any);

    let mom: ReturnType<typeof computeMonthOverMonth> = computeMonthOverMonth(kpis, null);
    if (req.query.month) {
      const prevMonth = getPreviousMonth(req.query.month as string);
      if (prevMonth) {
        const prevRecords = await SchoolResponse.find({ ...filter, month: prevMonth }).lean();
        const prevKPIs = computeDashboardKPIs(prevRecords as any);
        mom = computeMonthOverMonth(kpis, prevKPIs);
      }
    }

    const summary = generateProgramSummary(kpis, mom, districtStats, blockStats);
    const actions = generateRecommendedActions(kpis, districtStats, blockStats);

    res.json({ kpis, mom, summary, actions, districtStats, blockStats });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error';
    res.status(500).json({ error: message });
  }
}

export async function getFilterOptions(_req: Request, res: Response): Promise<void> {
  try {
    const months = await SchoolResponse.distinct('month');
    const districts = await SchoolResponse.distinct('district');
    const blocks = await SchoolResponse.distinct('block');
    const grades = await SchoolResponse.distinct('grade');
    const subjects = await SchoolResponse.distinct('subject');
    const sortedMonths = months.sort((a, b) => MONTH_ORDER.indexOf(a) - MONTH_ORDER.indexOf(b));
    res.json({ months: sortedMonths, districts, blocks, grades, subjects });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error';
    res.status(500).json({ error: message });
  }
}
