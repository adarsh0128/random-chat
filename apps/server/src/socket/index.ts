import type { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import { env } from '../config/env';
import { hashIpAddress, sessionService } from '../services/session.service';
import type {
  ClientToServerEvents,
  InterServerEvents,
  ServerToClientEvents,
  SocketData,
} from '../types/socket.types';
import { startCleanupScheduler, type TypedIoServer } from '../utils/cleanup';
import { logger } from '../utils/logger';
import { registerDisconnectHandler } from './handlers/disconnect.handler';
import { registerMatchmakingHandler } from './handlers/matchmaking.handler';
import { registerMessageHandler } from './handlers/message.handler';
import { registerReportHandler } from './handlers/report.handler';
import { registerSessionHandler } from './handlers/session.handler';

export function isAllowedOrigin(origin: string | undefined, allowedOrigins: string[]): boolean {
  if (!origin) {
    // Allow non-browser / same-origin / automated test clients in non-production,
    // or when explicitly permitted; browser connections always send Origin.
    return env.NODE_ENV !== 'production';
  }
  return allowedOrigins.includes(origin);
}

function extractClientIp(headers: Record<string, string | string[] | undefined>, fallback?: string): string {
  const forwarded = headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0]?.trim() || fallback || 'unknown';
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0]?.split(',')[0]?.trim() || fallback || 'unknown';
  }
  return fallback || 'unknown';
}

export interface SocketServerHandle {
  io: TypedIoServer;
  cleanupTimer: NodeJS.Timeout;
}

export function createSocketServer(
  httpServer: HttpServer,
  options?: { maxConnectionsPerIp?: number; allowedOrigins?: string[] }
): SocketServerHandle {
  const allowedOrigins = options?.allowedOrigins ?? env.allowedOriginsList;
  const maxConnectionsPerIp = options?.maxConnectionsPerIp ?? env.MAX_CONNECTIONS_PER_IP;

  const io: TypedIoServer = new Server<
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    SocketData
  >(httpServer, {
    maxHttpBufferSize: 16 * 1024, // 16 KB max payload per Socket.IO frame
    pingTimeout: 20_000,
    pingInterval: 25_000,
    cors: {
      origin: (origin, callback) => {
        if (isAllowedOrigin(origin, allowedOrigins)) {
          callback(null, true);
        } else {
          callback(new Error('Origin not allowed'));
        }
      },
      methods: ['GET', 'POST'],
      credentials: false,
    },
    allowRequest: (req, callback) => {
      const origin = req.headers.origin;
      if (!isAllowedOrigin(origin, allowedOrigins)) {
        logger.warn('socket.origin_rejected');
        callback('Origin not allowed', false);
        return;
      }

      const rawIp = extractClientIp(req.headers, req.socket.remoteAddress);
      const ipHash = hashIpAddress(rawIp);
      if (!sessionService.canAcceptConnection(ipHash, maxConnectionsPerIp)) {
        logger.warn('socket.connection_limit_reached');
        callback('Too many concurrent connections', false);
        return;
      }

      callback(null, true);
    },
  });

  io.use((socket, next) => {
    const rawIp = extractClientIp(
      socket.handshake.headers as Record<string, string | string[] | undefined>,
      socket.handshake.address
    );
    const ipHash = hashIpAddress(rawIp);

    if (!sessionService.canAcceptConnection(ipHash, maxConnectionsPerIp)) {
      next(new Error('Too many concurrent connections'));
      return;
    }

    const session = sessionService.createSession(socket.id, ipHash);
    socket.data.sessionId = session.sessionId;
    socket.data.ipHash = ipHash;
    next();
  });

  io.on('connection', (socket) => {
    registerSessionHandler(io, socket);
    registerMatchmakingHandler(io, socket);
    registerMessageHandler(io, socket);
    registerReportHandler(socket);
    registerDisconnectHandler(io, socket);
  });

  const cleanupTimer = startCleanupScheduler(io);
  return { io, cleanupTimer };
}
