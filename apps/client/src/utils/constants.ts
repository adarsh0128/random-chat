export const API_URL =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || 'http://localhost:4000';

export const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL?.replace(/\/+$/, '') || 'http://localhost:4000';

export const MAX_MESSAGE_LENGTH = 1000;
export const MAX_REPORT_EXPLANATION_LENGTH = 500;

export const REPORT_REASON_OPTIONS = [
  {
    value: 'spam',
    label: 'Spam',
    description: 'Unsolicited promotions, links, or repetitive automated text.',
  },
  {
    value: 'harassment',
    label: 'Harassment',
    description: 'Abusive language, threats, or targeted hostility.',
  },
  {
    value: 'inappropriate_content',
    label: 'Inappropriate content',
    description: 'Explicit, hateful, or illegal material.',
  },
  {
    value: 'suspicious_activity',
    label: 'Suspicious activity',
    description: 'Phishing attempts, impersonation, or scams.',
  },
  {
    value: 'other',
    label: 'Other',
    description: 'Another safety issue not listed above.',
  },
] as const;
