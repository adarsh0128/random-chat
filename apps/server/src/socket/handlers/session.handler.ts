import type { Socket } from 'socket.io';
import { sessionService } from '../../services/session.service';
import type {
  ClientToServerEvents,
  InterServerEvents,
  ServerToClientEvents,
  SocketData,
} from '../../types/socket.types';
import type { TypedIoServer } from '../../utils/cleanup';

export type TypedSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

export function registerSessionHandler(io: TypedIoServer, socket: TypedSocket): void {
  const session = sessionService.getById(socket.data.sessionId);
  if (!session) return;

  socket.emit('session:ready', {
    connectedAt: session.connectedAt,
    onlineCount: sessionService.getActiveCount(),
  });

  // Broadcast lightweight online count without exposing any identities
  io.emit('stats:online', {
    onlineCount: sessionService.getActiveCount(),
  });
}
