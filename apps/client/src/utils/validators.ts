import { MAX_MESSAGE_LENGTH, MAX_REPORT_EXPLANATION_LENGTH } from './constants';

export function sanitizeDraftMessage(raw: string): string {
  // eslint-disable-next-line no-control-regex
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

export function validateChatMessage(raw: string): {
  valid: boolean;
  sanitized: string;
  error?: string;
} {
  const sanitized = sanitizeDraftMessage(raw);
  if (!sanitized) {
    return { valid: false, sanitized, error: 'Message cannot be empty.' };
  }
  if (sanitized.length > MAX_MESSAGE_LENGTH) {
    return {
      valid: false,
      sanitized,
      error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
    };
  }
  return { valid: true, sanitized };
}

export function validateReportExplanation(raw: string): {
  valid: boolean;
  sanitized?: string;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, sanitized: undefined };
  }
  if (trimmed.length > MAX_REPORT_EXPLANATION_LENGTH) {
    return {
      valid: false,
      error: `Explanation must be ${MAX_REPORT_EXPLANATION_LENGTH} characters or fewer.`,
    };
  }
  return { valid: true, sanitized: trimmed };
}
