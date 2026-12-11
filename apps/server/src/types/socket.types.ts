import type { ReportReason } from '../models/Report.model';

export interface AckResponse<T = undefined> {
  ok: boolean;
  data?: T;
  error?: string;
  code?: string;
}

export interface ChatSendPayload {
  content: string;
  clientMessageId: string;
}

export interface ChatTypingPayload {
  isTyping: boolean;
}

export interface ReportSubmitPayload {
  reason: ReportReason;
  explanation?: string;
  incidentRef?: string;
}

export interface ClientToServerEvents {
  'queue:join': (ack?: (res: AckResponse<{ status: 'waiting' | 'matched' }>) => void) => void;
  'queue:leave': (ack?: (res: AckResponse) => void) => void;
  'chat:send': (
    payload: ChatSendPayload,
    ack?: (res: AckResponse<{ messageId: string; timestamp: number }>) => void
  ) => void;
  'chat:typing': (payload: ChatTypingPayload) => void;
  'chat:next': (ack?: (res: AckResponse<{ status: 'waiting' | 'matched' }>) => void) => void;
  'chat:disconnect': (ack?: (res: AckResponse) => void) => void;
  'report:submit': (
    payload: ReportSubmitPayload,
    ack?: (res: AckResponse<{ reportId: string; submittedAt: string }>) => void
  ) => void;
}

export interface ServerToClientEvents {
  'session:ready': (payload: { connectedAt: number; onlineCount: number }) => void;
  'queue:waiting': (payload: { joinedAt: number }) => void;
  'queue:cancelled': () => void;
  'match:found': (payload: { roomRef: string; matchedAt: number }) => void;
  'chat:message': (payload: {
    id: string;
    sender: 'stranger';
    content: string;
    timestamp: number;
  }) => void;
  'chat:typing': (payload: { isTyping: boolean }) => void;
  'chat:ended': (payload: {
    reason: 'partner_left' | 'partner_next' | 'self_left' | 'server_shutdown';
  }) => void;
  'server:shutdown': (payload: { message: string }) => void;
  'stats:online': (payload: { onlineCount: number }) => void;
  'error:event': (payload: { code: string; message: string }) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  sessionId: string;
  ipHash: string;
}
