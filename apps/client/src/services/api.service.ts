import type { ReportReason } from '@/types/chat.types';
import { API_URL } from '@/utils/constants';

export interface HealthStatusResponse {
  ok: boolean;
  status: string;
  stats: {
    onlineUsers: number;
    waitingInQueue: number;
    activeRooms: number;
  };
}

export async function fetchHealth(): Promise<HealthStatusResponse> {
  const response = await fetch(`${API_URL}/health`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }
  return response.json() as Promise<HealthStatusResponse>;
}

export async function submitReportHttp(payload: {
  reason: ReportReason;
  explanation?: string;
  incidentRef?: string;
}): Promise<{ reportId: string; submittedAt: string }> {
  const response = await fetch(`${API_URL}/api/reports`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const json = (await response.json()) as {
    ok: boolean;
    data?: { reportId: string; submittedAt: string };
    error?: string;
  };

  if (!response.ok || !json.ok || !json.data) {
    throw new Error(json.error || 'Unable to submit report.');
  }

  return json.data;
}
