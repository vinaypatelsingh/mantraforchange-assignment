import { Request, Response } from 'express';
import SchoolResponse from '../models/SchoolResponse';
import Grant from '../models/Grant';
import { computeDashboardKPIs } from '../services/kpiService';
import { generateAINarrative, NarrativeInput } from '../services/narrativeService';

export async function generateReport(req: Request, res: Response): Promise<void> {
  try {
    const {
      month,
      grantLabel,
      district,
    } = req.body as { month: string; grantLabel?: string; district?: string };

    if (!month) {
      res.status(400).json({ error: 'month is required' });
      return;
    }

    // Fetch school data for the month
    const filter: Record<string, unknown> = { month };
    if (district) filter.district = district;

    const records = await SchoolResponse.find(filter).lean();
    const kpis = computeDashboardKPIs(records as any);

    // Fetch grant data if grantLabel provided
    let utilizationPct = 0;
    let milestonesCompleted = 0;
    let risks: string[] = [];

    if (grantLabel) {
      const grant = await Grant.findOne({ grantLabel, reportingMonth: month }).lean();
      if (grant) {
        utilizationPct =
          grant.allocatedBudget > 0
            ? Math.round((grant.utilizedBudget / grant.allocatedBudget) * 1000) / 10
            : 0;
        milestonesCompleted = grant.milestonesCompleted;
        risks = grant.risks;
      }
    }

    const input: NarrativeInput = {
      month,
      attendancePercentage: kpis.attendancePct,
      participationPercentage: kpis.participationPct,
      evidencePercentage: kpis.evidencePct,
      utilizationPercentage: utilizationPct,
      milestonesCompleted,
      risks,
    };

    const narrative = await generateAINarrative(input);
    res.json({ narrative, kpis });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Report generation failed';
    res.status(500).json({ error: message });
  }
}
