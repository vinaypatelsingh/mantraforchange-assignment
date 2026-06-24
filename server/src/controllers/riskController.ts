import { Request, Response } from 'express';
import SchoolResponse from '../models/SchoolResponse';
import { classifyRisk, riskDistribution, RiskStatus } from '../services/riskEngine';

function buildFilter(query: Record<string, string | undefined>) {
  const filter: Record<string, unknown> = {};
  if (query.month) filter.month = query.month;
  if (query.district) filter.district = query.district;
  if (query.block) filter.block = query.block;
  if (query.grade) filter.grade = query.grade;
  if (query.subject) filter.subject = query.subject;
  return filter;
}

export async function getRisks(req: Request, res: Response): Promise<void> {
  try {
    const filter = buildFilter(req.query as Record<string, string>);
    const records = await SchoolResponse.find(filter).lean();

    const attendanceStatuses = records.map((r) => classifyRisk(r.attendanceRate)) as RiskStatus[];
    const participationStatuses = records.map((r) => classifyRisk(r.participationRate)) as RiskStatus[];
    const evidenceStatuses = records.map((r) => classifyRisk(r.evidenceSubmitted ? 100 : 0)) as RiskStatus[];

    const distribution = {
      attendance: riskDistribution(attendanceStatuses),
      participation: riskDistribution(participationStatuses),
      evidence: riskDistribution(evidenceStatuses),
    };

    // Per-school risk summary
    const schoolRisks = records.slice(0, 100).map((r) => ({
      schoolCode: r.schoolCode,
      schoolName: r.schoolName,
      district: r.district,
      block: r.block,
      month: r.month,
      attendanceRate: r.attendanceRate,
      attendanceRisk: classifyRisk(r.attendanceRate),
      participationRisk: classifyRisk(r.participationRate),
      evidenceRisk: classifyRisk(r.evidenceSubmitted ? 100 : 0),
      overallRisk: r.riskStatus,
    }));

    res.json({ distribution, schoolRisks, totalRecords: records.length });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error';
    res.status(500).json({ error: message });
  }
}
