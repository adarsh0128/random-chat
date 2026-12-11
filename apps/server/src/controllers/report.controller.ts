import type { Request, Response } from 'express';
import { reportService } from '../services/report.service';

export async function createReport(req: Request, res: Response): Promise<void> {
  const userAgent = req.get('user-agent') ?? '';
  const platform = userAgent.includes('Mobile') ? 'mobile' : 'desktop';

  const result = await reportService.submitReport({
    source: 'http',
    payload: req.body,
    platform,
  });

  if (!result.ok) {
    const status =
      result.code === 'RATE_LIMITED' ? 429 : result.code === 'STORAGE_ERROR' ? 503 : 400;
    res.status(status).json(result);
    return;
  }

  res.status(201).json({
    ok: true,
    data: {
      reportId: result.reportId,
      submittedAt: result.submittedAt,
    },
  });
}
