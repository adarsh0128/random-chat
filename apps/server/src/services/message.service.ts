import crypto from 'crypto';
import { z } from 'zod';
import { roomService } from './room.service';
import { sessionService } from './session.service';

export const MAX_MESSAGE_LENGTH = 1000;
export const MAX_MESSAGE_BYTES = 4096;
const MESSAGE_WINDOW_MS = 10_000;
const MAX_MESSAGES_PER_WINDOW = 20;
const DUPLICATE_ID_TTL_MS = 30_000;
const TYPING_WINDOW_MS = 5_000;
const MAX_TYPING_EVENTS_PER_WINDOW = 15;

const messagePayloadSchema = z.object({
  content: z.string().min(1).max(MAX_MESSAGE_LENGTH * 2),
  clientMessageId: z.string().min(1).max(64),
});

export type MessageValidationResult =
  | {
      ok: true;
      messageId: string;
      content: string;
      timestamp: number;
      partnerSocketId: string;
    }
  | {
      ok: false;
      code:
        | 'INVALID_PAYLOAD'
        | 'MESSAGE_TOO_LARGE'
        | 'EMPTY_MESSAGE'
        | 'NOT_IN_ROOM'
        | 'RATE_LIMITED'
        | 'DUPLICATE_MESSAGE'
        | 'PARTNER_UNAVAILABLE';
      error: string;
    };

/**
 * Strips null bytes and ASCII control characters except newline (\n) and tab (\t).
 * Does not HTML-escape because React renders text safely without innerHTML.
 */
export function sanitizeMessageText(raw: string): string {
  // eslint-disable-next-line no-control-regex
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

function pruneTimestamps(timestamps: number[], windowMs: number, now: number): number[] {
  const cutoff = now - windowMs;
  return timestamps.filter((ts) => ts > cutoff);
}

class MessageService {
  validateAndPrepareMessage(sessionId: string, rawPayload: unknown): MessageValidationResult {
    const session = sessionService.getById(sessionId);
    if (!session || session.state !== 'matched' || !session.roomId) {
      return {
        ok: false,
        code: 'NOT_IN_ROOM',
        error: 'You are not connected to a stranger right now.',
      };
    }

    if (!roomService.isParticipant(session.roomId, sessionId)) {
      return {
        ok: false,
        code: 'NOT_IN_ROOM',
        error: 'Room membership could not be verified.',
      };
    }

    const parsed = messagePayloadSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return {
        ok: false,
        code: 'INVALID_PAYLOAD',
        error: 'Invalid message format.',
      };
    }

    const sanitized = sanitizeMessageText(parsed.data.content);
    if (!sanitized) {
      return {
        ok: false,
        code: 'EMPTY_MESSAGE',
        error: 'Message cannot be empty.',
      };
    }

    if (
      sanitized.length > MAX_MESSAGE_LENGTH ||
      Buffer.byteLength(sanitized, 'utf8') > MAX_MESSAGE_BYTES
    ) {
      return {
        ok: false,
        code: 'MESSAGE_TOO_LARGE',
        error: `Message exceeds maximum length of ${MAX_MESSAGE_LENGTH} characters.`,
      };
    }

    const now = Date.now();

    // Duplicate event protection
    for (const [id, seenAt] of session.recentMessageIds.entries()) {
      if (now - seenAt > DUPLICATE_ID_TTL_MS) {
        session.recentMessageIds.delete(id);
      }
    }
    if (session.recentMessageIds.has(parsed.data.clientMessageId)) {
      return {
        ok: false,
        code: 'DUPLICATE_MESSAGE',
        error: 'Duplicate message ignored.',
      };
    }

    // Sliding-window rate limiting
    session.messageTimestamps = pruneTimestamps(session.messageTimestamps, MESSAGE_WINDOW_MS, now);
    if (session.messageTimestamps.length >= MAX_MESSAGES_PER_WINDOW) {
      return {
        ok: false,
        code: 'RATE_LIMITED',
        error: 'You are sending messages too fast. Please wait a moment.',
      };
    }

    const partnerSessionId = roomService.getPartnerSessionId(session.roomId, sessionId);
    if (!partnerSessionId) {
      return {
        ok: false,
        code: 'PARTNER_UNAVAILABLE',
        error: 'Stranger is no longer connected.',
      };
    }

    const partner = sessionService.getById(partnerSessionId);
    if (!partner) {
      return {
        ok: false,
        code: 'PARTNER_UNAVAILABLE',
        error: 'Stranger has disconnected.',
      };
    }

    session.recentMessageIds.set(parsed.data.clientMessageId, now);
    session.messageTimestamps.push(now);
    session.lastActivityAt = now;

    return {
      ok: true,
      messageId: crypto.randomUUID(),
      content: sanitized,
      timestamp: now,
      partnerSocketId: partner.socketId,
    };
  }

  validateTyping(sessionId: string): { allowed: boolean; partnerSocketId?: string } {
    const session = sessionService.getById(sessionId);
    if (!session || session.state !== 'matched' || !session.roomId) {
      return { allowed: false };
    }

    const now = Date.now();
    session.typingTimestamps = pruneTimestamps(session.typingTimestamps, TYPING_WINDOW_MS, now);
    if (session.typingTimestamps.length >= MAX_TYPING_EVENTS_PER_WINDOW) {
      return { allowed: false };
    }
    session.typingTimestamps.push(now);

    const partnerSessionId = roomService.getPartnerSessionId(session.roomId, sessionId);
    if (!partnerSessionId) return { allowed: false };
    const partner = sessionService.getById(partnerSessionId);
    if (!partner) return { allowed: false };

    return { allowed: true, partnerSocketId: partner.socketId };
  }
}

export const messageService = new MessageService();
