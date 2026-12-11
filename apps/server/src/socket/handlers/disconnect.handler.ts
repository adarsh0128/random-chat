import { matchmakingService } from '../../services/matchmaking.service';
import { sessionService } from '../../services/session.service';
import type { TypedIoServer } from '../../utils/cleanup';
import type { TypedSocket } from './session.handler';

export function registerDisconnectHandler(io: TypedIoServer, socket: TypedSocket): void {
  socket.on('disconnect', () => {
    const sessionId = socket.data.sessionId;
    const leftRoom = matchmakingService.handleDisconnect(sessionId);

    if (leftRoom && io.sockets.sockets.has(leftRoom.partnerSocketId)) {
      io.to(leftRoom.partnerSocketId).emit('chat:ended', { reason: 'partner_left' });
    }

    sessionService.removeSession(sessionId);

    io.emit('stats:online', {
      onlineCount: sessionService.getActiveCount(),
    });
  });
}
