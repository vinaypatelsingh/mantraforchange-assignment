import { Request, Response } from 'express';
import Grant from '../models/Grant';
import EvidenceAsset from '../models/EvidenceAsset';

export async function getGrants(_req: Request, res: Response): Promise<void> {
  try {
    const grants = await Grant.find().sort({ grantLabel: 1, reportingMonth: 1 }).lean();
    res.json({ grants });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error';
    res.status(500).json({ error: message });
  }
}

export async function getGrantById(req: Request, res: Response): Promise<void> {
  try {
    const grant = await Grant.findById(req.params.id).lean();
    if (!grant) {
      res.status(404).json({ error: 'Grant not found' });
      return;
    }
    const evidenceAssets = await EvidenceAsset.find({
      grantLabel: grant.grantLabel,
      reportingMonth: grant.reportingMonth,
    }).lean();

    const utilizationPct =
      grant.allocatedBudget > 0
        ? Math.round((grant.utilizedBudget / grant.allocatedBudget) * 1000) / 10
        : 0;

    res.json({ grant: { ...grant, utilizationPct }, evidenceAssets });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error';
    res.status(500).json({ error: message });
  }
}

export async function getGrantByLabel(req: Request, res: Response): Promise<void> {
  try {
    const { label, month } = req.query as { label: string; month: string };
    if (!label || !month) {
      res.status(400).json({ error: 'label and month query params required' });
      return;
    }
    const grant = await Grant.findOne({ grantLabel: label, reportingMonth: month }).lean();
    if (!grant) {
      res.status(404).json({ error: 'Grant not found' });
      return;
    }
    const evidenceAssets = await EvidenceAsset.find({
      grantLabel: label,
      reportingMonth: month,
    }).lean();

    const utilizationPct =
      grant.allocatedBudget > 0
        ? Math.round((grant.utilizedBudget / grant.allocatedBudget) * 1000) / 10
        : 0;

    res.json({ grant: { ...grant, utilizationPct }, evidenceAssets });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error';
    res.status(500).json({ error: message });
  }
}
