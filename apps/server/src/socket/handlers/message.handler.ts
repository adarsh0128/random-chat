import { messageService } from '../../services/message.service';
import type { TypedIoServer } from '../../utils/cleanup';
import type { TypedSocket } from './session.handler';

export function registerMessageHandler(io: TypedIoServer, socket: TypedSocket): void {
  socket.on('chat:send', (payload, ack) => {
    const sessionId = socket.data.sessionId;
    const result = messageService.validateAndPrepareMessage(sessionId, payload);

    if (!result.ok) {
      ack?.({ ok: false, code: result.code, error: result.error });
      if (result.code === 'RATE_LIMITED' || result.code === 'MESSAGE_TOO_LARGE') {
        socket.emit('error:event', { code: result.code, message: result.error });
      }
      return;
    }

    if (!io.sockets.sockets.has(result.partnerSocketId)) {
      ack?.({
        ok: false,
        code: 'PARTNER_UNAVAILABLE',
        error: 'Stranger has disconnected.',
      });
      return;
    }

    io.to(result.partnerSocketId).emit('chat:message', {
      id: result.messageId,
      sender: 'stranger',
      content: result.content,
      timestamp: result.timestamp,
    });

    ack?.({
      ok: true,
      data: {
        messageId: result.messageId,
        timestamp: result.timestamp,
      },
    });
  });

  socket.on('chat:typing', (payload) => {
    if (!payload || typeof payload.isTyping !== 'boolean') return;
    const result = messageService.validateTyping(socket.data.sessionId);
    if (!result.allowed || !result.partnerSocketId) return;

    if (io.sockets.sockets.has(result.partnerSocketId)) {
      io.to(result.partnerSocketId).emit('chat:typing', {
        isTyping: payload.isTyping,
      });
    }
  });
}
