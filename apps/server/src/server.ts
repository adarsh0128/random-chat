import http from 'http';
import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { env } from './config/env';
import { matchmakingService } from './services/matchmaking.service';
import { roomService } from './services/room.service';
import { sessionService } from './services/session.service';
import { createSocketServer } from './socket';
import { logger } from './utils/logger';

async function bootstrap(): Promise<void> {
  await connectDatabase(env.MONGODB_URI);

  const app = createApp(env.allowedOriginsList);
  const httpServer = http.createServer(app);
  const { io, cleanupTimer } = createSocketServer(httpServer);

  let isShuttingDown = false;

  const gracefulShutdown = async (signal: string) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    logger.info('server.shutdown_initiated', { signal });

    // Notify all connected users that in-memory rooms/queues are clearing due to server restart
    io.emit('server:shutdown', {
      message: 'Server is restarting for maintenance. Your temporary session has ended.',
    });
    io.emit('chat:ended', { reason: 'server_shutdown' });

    clearInterval(cleanupTimer);

    io.disconnectSockets(true);
    await new Promise<void>((resolve) => {
      io.close(() => resolve());
    });

    matchmakingService.clearAll();
    roomService.clearAll();
    sessionService.clearAll();

    await new Promise<void>((resolve) => {
      httpServer.close(() => resolve());
      httpServer.closeAllConnections();
    });

    await disconnectDatabase();
    logger.info('server.shutdown_complete');
    process.exit(0);
  };

  process.on('SIGTERM', () => {
    void gracefulShutdown('SIGTERM');
  });
  process.on('SIGINT', () => {
    void gracefulShutdown('SIGINT');
  });

  httpServer.listen(env.PORT, '0.0.0.0', () => {
    logger.info('server.listening', {
      port: env.PORT,
      host: '0.0.0.0',
      nodeEnv: env.NODE_ENV,
      allowedOriginsCount: env.allowedOriginsList.length,
    });
  });
}

void bootstrap();
