import crypto from 'crypto';
import { z } from 'zod';
import { isDatabaseReady } from '../config/database';
import { env } from '../config/env';
import {
  REPORT_REASONS,
  REPORT_RETENTION_MS,
  ReportModel,
  type ReportReason,
} from '../models/Report.model';
import { logger } from '../utils/logger';
import { sessionService } from './session.service';

const REPORT_WINDOW_MS = 10 * 60 * 1000;
const MAX_REPORTS_PER_WINDOW = 5;
const INCIDENT_REF_TTL_MS = 15 * 60 * 1000;

export const reportInputSchema = z.object({
  reason: z.enum(REPORT_REASONS),
  explanation: z
    .string()
    .trim()
    .max(500, 'Explanation must be 500 characters or fewer.')
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
  incidentRef: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_-]{4,64}$/, 'Invalid incident reference format.')
    .optional(),
});

export interface CreateReportResult {
  ok: true;
  reportId: string;
  submittedAt: string;
  persisted: boolean;
}

export interface CreateReportError {
  ok: false;
  code: 'INVALID_INPUT' | 'RATE_LIMITED' | 'STORAGE_ERROR';
  error: string;
}

class ReportService {
  async submitReport(params: {
    sessionId?: string;
    source: 'socket' | 'http';
    payload: unknown;
    platform?: string;
  }): Promise<CreateReportResult | CreateReportError> {
    const parsed = reportInputSchema.safeParse(params.payload);
    if (!parsed.success) {
      return {
        ok: false,
        code: 'INVALID_INPUT',
        error: parsed.error.issues[0]?.message ?? 'Invalid report data.',
      };
    }

    const now = Date.now();
    let resolvedIncidentRef = parsed.data.incidentRef;

    if (params.sessionId) {
      const session = sessionService.getById(params.sessionId);
      if (session) {
        session.reportTimestamps = session.reportTimestamps.filter(
          (ts) => now - ts < REPORT_WINDOW_MS
        );
        if (session.reportTimestamps.length >= MAX_REPORTS_PER_WINDOW) {
          return {
            ok: false,
            code: 'RATE_LIMITED',
            error: 'Too many reports submitted recently. Please wait before submitting again.',
          };
        }
        session.reportTimestamps.push(now);

        if (
          session.lastIncidentRef &&
          session.lastIncidentAt &&
          now - session.lastIncidentAt <= INCIDENT_REF_TTL_MS
        ) {
          resolvedIncidentRef = session.lastIncidentRef;
        }
      }
    }

    const incidentRef =
      resolvedIncidentRef ?? `opaque_${crypto.randomBytes(6).toString('hex')}`;
    const reportId = crypto.randomUUID();
    const submittedAt = new Date(now);
    const expiresAt = new Date(now + REPORT_RETENTION_MS);
    const reason: ReportReason = parsed.data.reason;

    if (isDatabaseReady()) {
      try {
        await ReportModel.create({
          reportId,
          reason,
          explanation: parsed.data.explanation,
          incidentRef,
          submittedAt,
          expiresAt,
          metadata: {
            source: params.source,
            appVersion: env.APP_VERSION,
            platform: params.platform?.slice(0, 32),
          },
        });

        logger.info('report.stored', {
          reportId,
          reason,
          source: params.source,
          persisted: true,
        });

        return {
          ok: true,
          reportId,
          submittedAt: submittedAt.toISOString(),
          persisted: true,
        };
      } catch (err) {
        logger.error('report.storage_failed', { error: err });
        return {
          ok: false,
          code: 'STORAGE_ERROR',
          error: 'Could not store report at this time.',
        };
      }
    }

    // Durable report storage disabled (no MONGODB_URI configured)
    logger.info('report.accepted_ephemeral', {
      reportId,
      reason,
      source: params.source,
      persisted: false,
    });

    return {
      ok: true,
      reportId,
      submittedAt: submittedAt.toISOString(),
      persisted: false,
    };
  }
}

export const reportService = new ReportService();
