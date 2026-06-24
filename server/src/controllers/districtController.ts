import { Request, Response } from 'express';
import SchoolResponse from '../models/SchoolResponse';
import { aggregateByDistrict } from '../services/kpiService';

function buildFilter(query: Record<string, string | undefined>) {
  const filter: Record<string, unknown> = {};
  if (query.month) filter.month = query.month;
  if (query.grade) filter.grade = query.grade;
  if (query.subject) filter.subject = query.subject;
  return filter;
}

export async function getDistricts(req: Request, res: Response): Promise<void> {
  try {
    const filter = buildFilter(req.query as Record<string, string>);
    const records = await SchoolResponse.find(filter).lean();
    const districtStats = aggregateByDistrict(records as any);
    res.json({ districts: districtStats, total: districtStats.length });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error';
    res.status(500).json({ error: message });
  }
}
