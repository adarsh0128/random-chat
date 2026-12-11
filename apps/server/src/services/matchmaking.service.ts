import crypto from 'crypto';
import { roomService, type RoomRecord } from './room.service';
import { sessionService, type SessionRecord } from './session.service';

export type SocketAliveChecker = (socketId: string) => boolean;

export interface MatchSuccess {
  matched: true;
  room: RoomRecord;
  sessionA: SessionRecord;
  sessionB: SessionRecord;
}

export interface MatchWaiting {
  matched: false;
  status: 'waiting' | 'already_searching' | 'already_matched' | 'cooldown' | 'not_found';
}

export type EnqueueResult = MatchSuccess | MatchWaiting;

export interface LeaveRoomResult {
  roomId: string;
  partnerSessionId: string;
  partnerSocketId: string;
}

const NEXT_COOLDOWN_MS = 350;

class MatchmakingService {
  private queue = new Set<string>();

  getQueueSize(): number {
    return this.queue.size;
  }

  isQueued(sessionId: string): boolean {
    return this.queue.has(sessionId);
  }

  enqueue(
    sessionId: string,
    isSocketAlive: SocketAliveChecker,
    avoidPartnerSessionId?: string | null
  ): EnqueueResult {
    const session = sessionService.getById(sessionId);
    if (!session) {
      return { matched: false, status: 'not_found' };
    }

    if (session.state === 'matched' || session.roomId !== null) {
      return { matched: false, status: 'already_matched' };
    }

    if (session.state === 'searching' && this.queue.has(sessionId)) {
      return { matched: false, status: 'already_searching' };
    }

    if (!isSocketAlive(session.socketId)) {
      return { matched: false, status: 'not_found' };
    }

    session.state = 'searching';
    this.queue.add(sessionId);

    return this.tryMatchForSession(sessionId, isSocketAlive, avoidPartnerSessionId);
  }

  private tryMatchForSession(
    sessionId: string,
    isSocketAlive: SocketAliveChecker,
    avoidPartnerSessionId?: string | null
  ): EnqueueResult {
    const requester = sessionService.getById(sessionId);
    if (!requester || requester.state !== 'searching' || requester.roomId !== null) {
      this.queue.delete(sessionId);
      return { matched: false, status: 'not_found' };
    }

    const candidates: SessionRecord[] = [];
    const staleIds: string[] = [];

    for (const candidateId of this.queue) {
      if (candidateId === sessionId) continue;

      const candidate = sessionService.getById(candidateId);
      if (
        !candidate ||
        candidate.state !== 'searching' ||
        candidate.roomId !== null ||
        !isSocketAlive(candidate.socketId)
      ) {
        staleIds.push(candidateId);
        continue;
      }

      candidates.push(candidate);
    }

    for (const staleId of staleIds) {
      this.queue.delete(staleId);
    }

    if (candidates.length === 0) {
      return { matched: false, status: 'waiting' };
    }

    // Prefer a stranger other than the immediate previous partner when other candidates exist.
    const preferred =
      avoidPartnerSessionId && candidates.length > 1
        ? candidates.filter((c) => c.sessionId !== avoidPartnerSessionId)
        : candidates;
    const pool = preferred.length > 0 ? preferred : candidates;

    const pickedIndex = pool.length === 1 ? 0 : crypto.randomInt(0, pool.length);
    const partner = pool[pickedIndex];

    // Atomic state transition for both sessions
    this.queue.delete(requester.sessionId);
    this.queue.delete(partner.sessionId);

    const room = roomService.createRoom(requester.sessionId, partner.sessionId);
    const now = Date.now();

    requester.state = 'matched';
    requester.roomId = room.roomId;
    requester.lastPartnerSessionId = partner.sessionId;
    requester.lastIncidentRef = room.roomRef;
    requester.lastIncidentAt = now;
    requester.lastActivityAt = now;

    partner.state = 'matched';
    partner.roomId = room.roomId;
    partner.lastPartnerSessionId = requester.sessionId;
    partner.lastIncidentRef = room.roomRef;
    partner.lastIncidentAt = now;
    partner.lastActivityAt = now;

    return {
      matched: true,
      room,
      sessionA: requester,
      sessionB: partner,
    };
  }

  dequeue(sessionId: string): boolean {
    const removed = this.queue.delete(sessionId);
    const session = sessionService.getById(sessionId);
    if (session && session.state === 'searching') {
      session.state = 'idle';
    }
    return removed;
  }

  leaveCurrentRoom(sessionId: string): LeaveRoomResult | null {
    const session = sessionService.getById(sessionId);
    if (!session || !session.roomId) {
      if (session && session.state === 'matched') {
        session.state = 'idle';
      }
      return null;
    }

    const roomId = session.roomId;
    const partnerSessionId = roomService.getPartnerSessionId(roomId, sessionId);
    roomService.destroyRoom(roomId);

    session.roomId = null;
    session.state = 'idle';
    session.lastActivityAt = Date.now();

    if (!partnerSessionId) {
      return null;
    }

    const partner = sessionService.getById(partnerSessionId);
    if (!partner) {
      return null;
    }

    partner.roomId = null;
    if (partner.state === 'matched') {
      partner.state = 'idle';
    }
    partner.lastActivityAt = Date.now();

    return {
      roomId,
      partnerSessionId: partner.sessionId,
      partnerSocketId: partner.socketId,
    };
  }

  nextStranger(
    sessionId: string,
    isSocketAlive: SocketAliveChecker
  ): {
    leftRoom: LeaveRoomResult | null;
    enqueueResult: EnqueueResult;
  } {
    const session = sessionService.getById(sessionId);
    if (!session) {
      return { leftRoom: null, enqueueResult: { matched: false, status: 'not_found' } };
    }

    const now = Date.now();
    if (now - session.lastNextAt < NEXT_COOLDOWN_MS) {
      return { leftRoom: null, enqueueResult: { matched: false, status: 'cooldown' } };
    }
    session.lastNextAt = now;

    if (session.state === 'searching' && this.queue.has(sessionId) && !session.roomId) {
      return { leftRoom: null, enqueueResult: { matched: false, status: 'already_searching' } };
    }

    const previousPartnerId = session.lastPartnerSessionId;
    const leftRoom = this.leaveCurrentRoom(sessionId);
    const enqueueResult = this.enqueue(sessionId, isSocketAlive, previousPartnerId);

    return { leftRoom, enqueueResult };
  }

  handleDisconnect(sessionId: string): LeaveRoomResult | null {
    this.queue.delete(sessionId);
    return this.leaveCurrentRoom(sessionId);
  }

  clearAll(): void {
    this.queue.clear();
  }
}

export const matchmakingService = new MatchmakingService();
