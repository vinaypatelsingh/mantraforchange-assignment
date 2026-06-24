import { Request, Response } from 'express';
import SchoolResponse from '../models/SchoolResponse';
import {
  computeDashboardKPIs,
  aggregateByDistrict,
  aggregateByBlock,
  generateRecommendedActions,
} from '../services/kpiService';

function buildFilter(query: Record<string, string | undefined>) {
  const filter: Record<string, unknown> = {};
  if (query.month) filter.month = query.month;
  if (query.district) filter.district = query.district;
  if (query.block) filter.block = query.block;
  if (query.grade) filter.grade = query.grade;
  if (query.subject) filter.subject = query.subject;
  return filter;
}

export async function getActions(req: Request, res: Response): Promise<void> {
  try {
    const filter = buildFilter(req.query as Record<string, string>);
    const records = await SchoolResponse.find(filter).lean();
    const kpis = computeDashboardKPIs(records as any);
    const districtStats = aggregateByDistrict(records as any);
    const blockStats = aggregateByBlock(records as any);
    const actions = generateRecommendedActions(kpis, districtStats, blockStats);
    res.json({ actions });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error';
    res.status(500).json({ error: message });
  }
}
