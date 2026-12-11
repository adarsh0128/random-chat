import crypto from 'crypto';

export type SessionState = 'idle' | 'searching' | 'matched';

export interface SessionRecord {
  sessionId: string;
  socketId: string;
  ipHash: string;
  state: SessionState;
  roomId: string | null;
  lastPartnerSessionId: string | null;
  lastIncidentRef: string | null;
  lastIncidentAt: number | null;
  connectedAt: number;
  lastActivityAt: number;
  lastNextAt: number;
  recentMessageIds: Map<string, number>;
  messageTimestamps: number[];
  typingTimestamps: number[];
  reportTimestamps: number[];
}

const EPHEMERAL_IP_SALT = crypto.randomBytes(32).toString('hex');

export function hashIpAddress(rawIp: string): string {
  return crypto
    .createHmac('sha256', EPHEMERAL_IP_SALT)
    .update(rawIp || 'unknown')
    .digest('hex')
    .slice(0, 24);
}

class SessionService {
  private sessionsById = new Map<string, SessionRecord>();
  private sessionIdBySocketId = new Map<string, string>();
  private activeCountByIpHash = new Map<string, number>();

  canAcceptConnection(ipHash: string, maxPerIp: number): boolean {
    const current = this.activeCountByIpHash.get(ipHash) ?? 0;
    return current < maxPerIp;
  }

  createSession(socketId: string, ipHash: string): SessionRecord {
    const sessionId = crypto.randomBytes(24).toString('base64url');
    const now = Date.now();
    const record: SessionRecord = {
      sessionId,
      socketId,
      ipHash,
      state: 'idle',
      roomId: null,
      lastPartnerSessionId: null,
      lastIncidentRef: null,
      lastIncidentAt: null,
      connectedAt: now,
      lastActivityAt: now,
      lastNextAt: 0,
      recentMessageIds: new Map(),
      messageTimestamps: [],
      typingTimestamps: [],
      reportTimestamps: [],
    };

    this.sessionsById.set(sessionId, record);
    this.sessionIdBySocketId.set(socketId, sessionId);
    this.activeCountByIpHash.set(ipHash, (this.activeCountByIpHash.get(ipHash) ?? 0) + 1);

    return record;
  }

  getById(sessionId: string): SessionRecord | undefined {
    return this.sessionsById.get(sessionId);
  }

  getBySocketId(socketId: string): SessionRecord | undefined {
    const sessionId = this.sessionIdBySocketId.get(socketId);
    if (!sessionId) return undefined;
    return this.sessionsById.get(sessionId);
  }

  touchActivity(sessionId: string): void {
    const session = this.sessionsById.get(sessionId);
    if (session) {
      session.lastActivityAt = Date.now();
    }
  }

  removeSession(sessionId: string): SessionRecord | undefined {
    const session = this.sessionsById.get(sessionId);
    if (!session) return undefined;

    this.sessionsById.delete(sessionId);
    this.sessionIdBySocketId.delete(session.socketId);

    const ipCount = this.activeCountByIpHash.get(session.ipHash) ?? 0;
    if (ipCount <= 1) {
      this.activeCountByIpHash.delete(session.ipHash);
    } else {
      this.activeCountByIpHash.set(session.ipHash, ipCount - 1);
    }

    return session;
  }

  getAllSessions(): SessionRecord[] {
    return Array.from(this.sessionsById.values());
  }

  getActiveCount(): number {
    return this.sessionsById.size;
  }

  clearAll(): void {
    this.sessionsById.clear();
    this.sessionIdBySocketId.clear();
    this.activeCountByIpHash.clear();
  }
}

export const sessionService = new SessionService();
