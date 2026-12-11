import type { Server } from 'socket.io';
import { matchmakingService } from '../services/matchmaking.service';
import { roomService } from '../services/room.service';
import { sessionService } from '../services/session.service';
import type {
  ClientToServerEvents,
  InterServerEvents,
  ServerToClientEvents,
  SocketData,
} from '../types/socket.types';
import { logger } from './logger';

const CLEANUP_INTERVAL_MS = 30_000;
const STALE_SESSION_MS = 1000 * 60 * 60 * 4; // 4 hours max idle safeguard

export type TypedIoServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

export function runStaleCleanup(io: TypedIoServer): {
  removedSessions: number;
  removedRooms: number;
} {
  let removedSessions = 0;
  let removedRooms = 0;
  const now = Date.now();

  for (const session of sessionService.getAllSessions()) {
    const socketConnected = io.sockets.sockets.has(session.socketId);
    const isStale = now - session.lastActivityAt > STALE_SESSION_MS;

    if (!socketConnected || isStale) {
      const leftRoom = matchmakingService.handleDisconnect(session.sessionId);
      if (leftRoom && io.sockets.sockets.has(leftRoom.partnerSocketId)) {
        io.to(leftRoom.partnerSocketId).emit('chat:ended', { reason: 'partner_left' });
      }
      sessionService.removeSession(session.sessionId);
      removedSessions += 1;
    }
  }

  // Sweep orphaned rooms where either participant no longer exists
  for (const room of roomService.getAllRooms()) {
    const [a, b] = room.participants;
    const sessionA = sessionService.getById(a);
    const sessionB = sessionService.getById(b);
    if (
      !sessionA ||
      !sessionB ||
      sessionA.roomId !== room.roomId ||
      sessionB.roomId !== room.roomId
    ) {
      roomService.destroyRoom(room.roomId);
      removedRooms += 1;
    }
  }

  if (removedSessions > 0 || removedRooms > 0) {
    logger.info('cleanup.sweep', { removedSessions, removedRooms });
  }

  return { removedSessions, removedRooms };
}

export function startCleanupScheduler(io: TypedIoServer): NodeJS.Timeout {
  const timer = setInterval(() => {
    runStaleCleanup(io);
  }, CLEANUP_INTERVAL_MS);
  timer.unref();
  return timer;
}
