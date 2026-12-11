export type ConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error';

export type ChatPhase =
  | 'idle'
  | 'searching'
  | 'matched'
  | 'ended';

export type ChatEndedReason =
  | 'partner_left'
  | 'partner_next'
  | 'self_left'
  | 'server_shutdown'
  | null;

export type ReportReason =
  | 'spam'
  | 'harassment'
  | 'inappropriate_content'
  | 'suspicious_activity'
  | 'other';

export interface ChatMessage {
  id: string;
  clientMessageId?: string;
  sender: 'you' | 'stranger' | 'system';
  content: string;
  timestamp: number;
  status?: 'sending' | 'sent' | 'failed';
}
