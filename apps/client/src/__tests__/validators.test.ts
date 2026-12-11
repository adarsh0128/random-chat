import { describe, expect, it } from 'vitest';
import {
  sanitizeDraftMessage,
  validateChatMessage,
  validateReportExplanation,
} from '@/utils/validators';

describe('Frontend validators', () => {
  it('strips control chars and rejects empty or oversized messages', () => {
    expect(sanitizeDraftMessage('  hi\u0000there  ')).toBe('hithere');
    expect(validateChatMessage('   ').valid).toBe(false);
    expect(validateChatMessage('a'.repeat(1001)).valid).toBe(false);
    expect(validateChatMessage('Hello stranger!').valid).toBe(true);
  });

  it('validates optional report explanations', () => {
    expect(validateReportExplanation('   ')).toEqual({ valid: true, sanitized: undefined });
    expect(validateReportExplanation('a'.repeat(501)).valid).toBe(false);
    expect(validateReportExplanation('  Repeated spam links  ')).toEqual({
      valid: true,
      sanitized: 'Repeated spam links',
    });
  });
});
