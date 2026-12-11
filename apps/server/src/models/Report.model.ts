import mongoose, { Schema, Document } from 'mongoose';

export const REPORT_REASONS = [
  'spam',
  'harassment',
  'inappropriate_content',
  'suspicious_activity',
  'other',
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number];

/**
 * Retention policy: Reports are automatically purged after 30 days via MongoDB TTL index.
 * No chat messages, IP addresses, or permanent user identities are ever stored.
 */
export const REPORT_RETENTION_DAYS = 30;
export const REPORT_RETENTION_MS = REPORT_RETENTION_DAYS * 24 * 60 * 60 * 1000;

export interface ReportDocument extends Document {
  reportId: string;
  reason: ReportReason;
  explanation?: string;
  incidentRef: string;
  submittedAt: Date;
  expiresAt: Date;
  metadata: {
    source: 'socket' | 'http';
    appVersion: string;
    platform?: string;
  };
}

const ReportSchema = new Schema<ReportDocument>(
  {
    reportId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    reason: {
      type: String,
      required: true,
      enum: REPORT_REASONS,
    },
    explanation: {
      type: String,
      required: false,
      maxlength: 500,
      trim: true,
    },
    incidentRef: {
      type: String,
      required: true,
      maxlength: 128,
    },
    submittedAt: {
      type: Date,
      required: true,
      default: () => new Date(),
    },
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + REPORT_RETENTION_MS),
    },
    metadata: {
      source: {
        type: String,
        enum: ['socket', 'http'],
        required: true,
      },
      appVersion: {
        type: String,
        required: true,
        maxlength: 32,
      },
      platform: {
        type: String,
        required: false,
        maxlength: 32,
      },
    },
  },
  {
    versionKey: false,
    collection: 'reports',
  }
);

// MongoDB TTL index: deletes the document when expiresAt is reached.
ReportSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const ReportModel =
  mongoose.models.Report || mongoose.model<ReportDocument>('Report', ReportSchema);
