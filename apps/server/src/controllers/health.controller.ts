import type { Request, Response } from 'express';
import { isDatabaseReady } from '../config/database';
import { env } from '../config/env';
import { matchmakingService } from '../services/matchmaking.service';
import { roomService } from '../services/room.service';
import { sessionService } from '../services/session.service';

export function getHealth(_req: Request, res: Response): void {
  res.status(200).json({
    ok: true,
    status: 'healthy',
    version: env.APP_VERSION,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    stats: {
      onlineUsers: sessionService.getActiveCount(),
      waitingInQueue: matchmakingService.getQueueSize(),
      activeRooms: roomService.getActiveRoomCount(),
    },
    reportStorage: isDatabaseReady() ? 'mongodb' : 'ephemeral',
  });
}
