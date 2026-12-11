import { matchmakingService } from '../../services/matchmaking.service';
import { sessionService } from '../../services/session.service';
import type { TypedIoServer } from '../../utils/cleanup';
import { logger } from '../../utils/logger';
import type { TypedSocket } from './session.handler';

export function registerMatchmakingHandler(io: TypedIoServer, socket: TypedSocket): void {
  const isSocketAlive = (socketId: string): boolean => io.sockets.sockets.has(socketId);

  socket.on('queue:join', (ack) => {
    const sessionId = socket.data.sessionId;
    const result = matchmakingService.enqueue(sessionId, isSocketAlive);

    if (result.matched) {
      const matchedAt = Date.now();
      io.to(result.sessionA.socketId).emit('match:found', {
        roomRef: result.room.roomRef,
        matchedAt,
      });
      io.to(result.sessionB.socketId).emit('match:found', {
        roomRef: result.room.roomRef,
        matchedAt,
      });
      logger.debug('matchmaking.matched', { roomRef: result.room.roomRef });
      ack?.({ ok: true, data: { status: 'matched' } });
      return;
    }

    if (result.status === 'waiting' || result.status === 'already_searching') {
      socket.emit('queue:waiting', { joinedAt: Date.now() });
      ack?.({ ok: true, data: { status: 'waiting' } });
      return;
    }

    if (result.status === 'already_matched') {
      ack?.({ ok: true, data: { status: 'matched' } });
      return;
    }

    ack?.({ ok: false, code: 'SESSION_INVALID', error: 'Session is not active.' });
  });

  socket.on('queue:leave', (ack) => {
    const sessionId = socket.data.sessionId;
    matchmakingService.dequeue(sessionId);
    socket.emit('queue:cancelled');
    ack?.({ ok: true });
  });

  socket.on('chat:next', (ack) => {
    const sessionId = socket.data.sessionId;
    const { leftRoom, enqueueResult } = matchmakingService.nextStranger(sessionId, isSocketAlive);

    if (leftRoom && isSocketAlive(leftRoom.partnerSocketId)) {
      io.to(leftRoom.partnerSocketId).emit('chat:ended', { reason: 'partner_next' });
    }

    if (enqueueResult.matched) {
      const matchedAt = Date.now();
      io.to(enqueueResult.sessionA.socketId).emit('match:found', {
        roomRef: enqueueResult.room.roomRef,
        matchedAt,
      });
      io.to(enqueueResult.sessionB.socketId).emit('match:found', {
        roomRef: enqueueResult.room.roomRef,
        matchedAt,
      });
      ack?.({ ok: true, data: { status: 'matched' } });
      return;
    }

    if (
      enqueueResult.status === 'waiting' ||
      enqueueResult.status === 'already_searching'
    ) {
      socket.emit('queue:waiting', { joinedAt: Date.now() });
      ack?.({ ok: true, data: { status: 'waiting' } });
      return;
    }

    if (enqueueResult.status === 'cooldown') {
      ack?.({ ok: false, code: 'COOLDOWN', error: 'Please wait a moment before skipping again.' });
      return;
    }

    ack?.({ ok: false, code: 'NEXT_FAILED', error: 'Could not find next stranger.' });
  });

  socket.on('chat:disconnect', (ack) => {
    const sessionId = socket.data.sessionId;
    const session = sessionService.getById(sessionId);
    if (!session) {
      ack?.({ ok: false, code: 'SESSION_INVALID', error: 'Session not active.' });
      return;
    }

    matchmakingService.dequeue(sessionId);
    const leftRoom = matchmakingService.leaveCurrentRoom(sessionId);

    if (leftRoom && isSocketAlive(leftRoom.partnerSocketId)) {
      io.to(leftRoom.partnerSocketId).emit('chat:ended', { reason: 'partner_left' });
    }

    socket.emit('chat:ended', { reason: 'self_left' });
    ack?.({ ok: true });
  });
}
