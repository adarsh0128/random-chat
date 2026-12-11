import { describe, expect, it } from 'vitest';
import { REPORT_RETENTION_DAYS, ReportModel } from '../models/Report.model';
import { reportService } from '../services/report.service';

describe('Report Model & Service', () => {
  it('defines a 30-day TTL index on expiresAt and excludes message/IP fields', () => {
    expect(REPORT_RETENTION_DAYS).toBe(30);
    const indexes = ReportModel.schema.indexes();
    const ttlIndex = indexes.find(
      ([fields, opts]) => 'expiresAt' in fields && opts?.expireAfterSeconds === 0
    );
    expect(ttlIndex).toBeDefined();

    const paths = Object.keys(ReportModel.schema.paths);
    expect(paths).not.toContain('messages');
    expect(paths).not.toContain('ipAddress');
    expect(paths).not.toContain('sessionId');
  });

  it('validates report reasons and rejects oversized explanations', async () => {
    const invalidReason = await reportService.submitReport({
      source: 'http',
      payload: { reason: 'unknown_reason' },
    });
    expect(invalidReason.ok).toBe(false);

    const tooLong = await reportService.submitReport({
      source: 'http',
      payload: { reason: 'spam', explanation: 'x'.repeat(501) },
    });
    expect(tooLong.ok).toBe(false);
    if (!tooLong.ok) expect(tooLong.code).toBe('INVALID_INPUT');

    const valid = await reportService.submitReport({
      source: 'http',
      payload: { reason: 'harassment', explanation: 'Unwanted hostility' },
    });
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.reportId).toBeTruthy();
      expect(valid.submittedAt).toBeTruthy();
    }
  });
});
