import { beforeEach, describe, expect, it } from 'vitest';
import { matchmakingService } from '../services/matchmaking.service';
import { messageService } from '../services/message.service';
import { roomService } from '../services/room.service';
import { hashIpAddress, sessionService } from '../services/session.service';

describe('Session, Matchmaking, Room & Message Services', () => {
  beforeEach(() => {
    matchmakingService.clearAll();
    roomService.clearAll();
    sessionService.clearAll();
  });

  it('creates cryptographically distinct sessions and enforces per-IP connection cap', () => {
    const ipHash = hashIpAddress('203.0.113.10');
    expect(sessionService.canAcceptConnection(ipHash, 2)).toBe(true);

    const s1 = sessionService.createSession('sock-1', ipHash);
    const s2 = sessionService.createSession('sock-2', ipHash);

    expect(s1.sessionId).not.toBe(s2.sessionId);
    expect(s1.sessionId.length).toBeGreaterThanOrEqual(24);
    expect(sessionService.canAcceptConnection(ipHash, 2)).toBe(false);

    sessionService.removeSession(s1.sessionId);
    expect(sessionService.canAcceptConnection(ipHash, 2)).toBe(true);
  });

  it('matches two searching users into an isolated room and prevents duplicate matching', () => {
    const s1 = sessionService.createSession('sock-1', 'ip1');
    const s2 = sessionService.createSession('sock-2', 'ip2');
    const isAlive = () => true;

    const r1 = matchmakingService.enqueue(s1.sessionId, isAlive);
    expect(r1.matched).toBe(false);
    if (!r1.matched) expect(r1.status).toBe('waiting');

    // Duplicate enqueue by same user stays waiting, never self-matches
    const r1Dup = matchmakingService.enqueue(s1.sessionId, isAlive);
    expect(r1Dup.matched).toBe(false);
    if (!r1Dup.matched) expect(r1Dup.status).toBe('already_searching');

    const r2 = matchmakingService.enqueue(s2.sessionId, isAlive);
    expect(r2.matched).toBe(true);
    if (r2.matched) {
      expect(r2.room.participants).toContain(s1.sessionId);
      expect(r2.room.participants).toContain(s2.sessionId);
      expect(roomService.getActiveRoomCount()).toBe(1);
    }

    // Already matched user cannot re-enter queue
    const rAlready = matchmakingService.enqueue(s1.sessionId, isAlive);
    expect(rAlready.matched).toBe(false);
    if (!rAlready.matched) expect(rAlready.status).toBe('already_matched');
  });

  it('matches multiple users cleanly with zero duplicate rooms or self-matches', () => {
    const sessions = Array.from({ length: 10 }, (_, idx) =>
      sessionService.createSession(`sock-${idx}`, `ip-${idx}`)
    );
    const isAlive = () => true;

    let matchCount = 0;
    for (const s of sessions) {
      const res = matchmakingService.enqueue(s.sessionId, isAlive);
      if (res.matched) {
        matchCount += 1;
        expect(res.sessionA.sessionId).not.toBe(res.sessionB.sessionId);
      }
    }

    expect(matchCount).toBe(5);
    expect(roomService.getActiveRoomCount()).toBe(5);
    expect(matchmakingService.getQueueSize()).toBe(0);
  });

  it('handles Next Stranger cleanly and cleans up the previous room', () => {
    const s1 = sessionService.createSession('sock-1', 'ip1');
    const s2 = sessionService.createSession('sock-2', 'ip2');
    const s3 = sessionService.createSession('sock-3', 'ip3');
    const isAlive = () => true;

    matchmakingService.enqueue(s1.sessionId, isAlive);
    const firstMatch = matchmakingService.enqueue(s2.sessionId, isAlive);
    expect(firstMatch.matched).toBe(true);

    // s3 joins queue and waits
    const waiting = matchmakingService.enqueue(s3.sessionId, isAlive);
    expect(waiting.matched).toBe(false);

    // s1 clicks Next Stranger -> leaves s2, pairs with s3
    const nextRes = matchmakingService.nextStranger(s1.sessionId, isAlive);
    expect(nextRes.leftRoom?.partnerSessionId).toBe(s2.sessionId);
    expect(nextRes.enqueueResult.matched).toBe(true);
    if (nextRes.enqueueResult.matched) {
      const pair = nextRes.enqueueResult.room.participants;
      expect(pair).toContain(s1.sessionId);
      expect(pair).toContain(s3.sessionId);
    }

    expect(s2.state).toBe('idle');
    expect(s2.roomId).toBeNull();
    expect(roomService.getActiveRoomCount()).toBe(1);
  });

  it('validates message size, duplicate clientMessageId, and rate limits', () => {
    const s1 = sessionService.createSession('sock-1', 'ip1');
    const s2 = sessionService.createSession('sock-2', 'ip2');
    matchmakingService.enqueue(s1.sessionId, () => true);
    matchmakingService.enqueue(s2.sessionId, () => true);

    const okRes = messageService.validateAndPrepareMessage(s1.sessionId, {
      content: 'Hello stranger!',
      clientMessageId: 'msg-1',
    });
    expect(okRes.ok).toBe(true);

    const dupRes = messageService.validateAndPrepareMessage(s1.sessionId, {
      content: 'Hello stranger!',
      clientMessageId: 'msg-1',
    });
    expect(dupRes.ok).toBe(false);
    if (!dupRes.ok) expect(dupRes.code).toBe('DUPLICATE_MESSAGE');

    const tooLongRes = messageService.validateAndPrepareMessage(s1.sessionId, {
      content: 'a'.repeat(1001),
      clientMessageId: 'msg-long',
    });
    expect(tooLongRes.ok).toBe(false);
    if (!tooLongRes.ok) expect(tooLongRes.code).toBe('MESSAGE_TOO_LARGE');

    // Exhaust 20 messages per 10s window (1 already sent)
    for (let i = 2; i <= 20; i++) {
      const res = messageService.validateAndPrepareMessage(s1.sessionId, {
        content: `Message ${i}`,
        clientMessageId: `msg-${i}`,
      });
      expect(res.ok).toBe(true);
    }

    const rateLimited = messageService.validateAndPrepareMessage(s1.sessionId, {
      content: 'Message 21',
      clientMessageId: 'msg-21',
    });
    expect(rateLimited.ok).toBe(false);
    if (!rateLimited.ok) expect(rateLimited.code).toBe('RATE_LIMITED');
  });
});
