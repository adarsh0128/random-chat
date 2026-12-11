import http from 'http';
import { io as createClient, type Socket } from 'socket.io-client';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { env } from '../config/env';
import { matchmakingService } from '../services/matchmaking.service';
import { roomService } from '../services/room.service';
import { sessionService } from '../services/session.service';
import { createSocketServer } from '../socket';
import type { ClientToServerEvents, ServerToClientEvents } from '../types/socket.types';

type ClientSock = Socket<ServerToClientEvents, ClientToServerEvents>;

function connectSocket(
  port: number,
  extraHeaders?: Record<string, string>
): Promise<{ socket: ClientSock; ready: { connectedAt: number; onlineCount: number } }> {
  return new Promise((resolve, reject) => {
    const socket: ClientSock = createClient(`http://127.0.0.1:${port}`, {
      transports: ['websocket'],
      forceNew: true,
      reconnection: false,
      extraHeaders,
    });

    const timeout = setTimeout(() => {
      socket.disconnect();
      reject(new Error('Timed out waiting for session:ready'));
    }, 5000);

    socket.on('session:ready', (payload) => {
      clearTimeout(timeout);
      resolve({ socket, ready: payload });
    });

    socket.on('connect_error', (err) => {
      clearTimeout(timeout);
      reject(err);
    });
  });
}

describe('Real-Time Socket.IO, Security & Concurrency Integration', () => {
  let httpServer: http.Server;
  let port: number;
  let cleanupTimer: NodeJS.Timeout;
  let ioServer: ReturnType<typeof createSocketServer>['io'];

  beforeAll(async () => {
    const app = createApp(['http://localhost:5173']);
    httpServer = http.createServer(app);
    const socketHandle = createSocketServer(httpServer, {
      maxConnectionsPerIp: 100,
      allowedOrigins: ['http://localhost:5173'],
    });
    ioServer = socketHandle.io;
    cleanupTimer = socketHandle.cleanupTimer;

    await new Promise<void>((resolve) => {
      httpServer.listen(0, '127.0.0.1', () => {
        const addr = httpServer.address();
        port = typeof addr === 'object' && addr ? addr.port : 0;
        resolve();
      });
    });
  });

  beforeEach(() => {
    matchmakingService.clearAll();
    roomService.clearAll();
    sessionService.clearAll();
  });

  afterAll(async () => {
    clearInterval(cleanupTimer);
    await new Promise<void>((resolve) => ioServer.close(() => resolve()));
    if (httpServer.listening) {
      await new Promise<void>((resolve) => httpServer.close(() => resolve()));
    }
  });

  it('serves GET /health and blocks unauthorized GET /api/reports', async () => {
    const healthRes = await request(httpServer).get('/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.ok).toBe(true);
    expect(healthRes.body.status).toBe('healthy');

    const getReportsRes = await request(httpServer).get('/api/reports');
    expect(getReportsRes.status).toBe(404);
  });

  it('allows health checks without Origin in production and rejects disallowed Origins with 403', async () => {
    const previousEnv = env.NODE_ENV;
    env.NODE_ENV = 'production';
    try {
      const noOriginRes = await request(httpServer).get('/health');
      expect(noOriginRes.status).toBe(200);
      expect(noOriginRes.headers['access-control-allow-origin']).toBeUndefined();

      const allowedRes = await request(httpServer)
        .get('/health')
        .set('Origin', 'http://localhost:5173');
      expect(allowedRes.status).toBe(200);
      expect(allowedRes.headers['access-control-allow-origin']).toBe('http://localhost:5173');

      const disallowedRes = await request(httpServer)
        .get('/health')
        .set('Origin', 'https://evil-site.example');
      expect(disallowedRes.status).toBe(403);
      expect(disallowedRes.body.code).toBe('CORS_NOT_ALLOWED');
      expect(disallowedRes.headers['access-control-allow-origin']).toBeUndefined();
    } finally {
      env.NODE_ENV = previousEnv;
    }
  });

  it('rejects WebSocket connections from disallowed origins', async () => {
    await expect(
      connectSocket(port, { Origin: 'https://evil-site.example' })
    ).rejects.toThrow();
  });

  it('never leaks private sessionId on session:ready and relays messages between 2 users', async () => {
    const { socket: a, ready: readyA } = await connectSocket(port, {
      Origin: 'http://localhost:5173',
    });
    const { socket: b } = await connectSocket(port, {
      Origin: 'http://localhost:5173',
    });

    expect((readyA as Record<string, unknown>).sessionId).toBeUndefined();

    const matchedA = new Promise<{ roomRef: string }>((res) => a.once('match:found', res));
    const matchedB = new Promise<{ roomRef: string }>((res) => b.once('match:found', res));

    a.emit('queue:join');
    b.emit('queue:join');

    const [mA, mB] = await Promise.all([matchedA, matchedB]);
    expect(mA.roomRef).toBe(mB.roomRef);

    const msgFromA = new Promise<{ id: string; sender: string; content: string }>((res) =>
      b.once('chat:message', res)
    );

    const ack = await new Promise<{ ok: boolean; data?: { messageId: string } }>((res) =>
      a.emit('chat:send', { content: 'Hey there!', clientMessageId: 'cid-1' }, res)
    );
    expect(ack.ok).toBe(true);

    const received = await msgFromA;
    expect(received.sender).toBe('stranger');
    expect(received.content).toBe('Hey there!');

    // Next Stranger notifies partner and cleans up room
    const endedForB = new Promise<{ reason: string }>((res) => b.once('chat:ended', res));
    a.emit('chat:next');
    const endPayload = await endedForB;
    expect(endPayload.reason).toBe('partner_next');

    a.disconnect();
    b.disconnect();
  });

  it('accepts report submission via socket and HTTP without saving chat messages', async () => {
    const { socket: a } = await connectSocket(port, { Origin: 'http://localhost:5173' });

    const reportAck = await new Promise<{
      ok: boolean;
      data?: { reportId: string; submittedAt: string };
    }>((res) =>
      a.emit(
        'report:submit',
        { reason: 'spam', explanation: 'Sending repeated promo links' },
        res
      )
    );

    expect(reportAck.ok).toBe(true);
    expect(reportAck.data?.reportId).toBeTruthy();

    const httpReport = await request(httpServer)
      .post('/api/reports')
      .set('Origin', 'http://localhost:5173')
      .send({ reason: 'harassment', explanation: 'Rude behavior' });

    expect(httpReport.status).toBe(201);
    expect(httpReport.body.ok).toBe(true);
    expect(httpReport.body.data.reportId).toBeTruthy();

    a.disconnect();
  });

  it.each([10, 25, 50])(
    'handles %i concurrent connections matching, messaging, and cleaning up rooms',
    async (concurrency) => {
      const clients: ClientSock[] = [];
      const matchedPairs = new Map<string, ClientSock[]>();
      let matchedCount = 0;
      const expectedPairs = Math.floor(concurrency / 2);
      const expectedMatchedClients = expectedPairs * 2;

      const allExpectedMatched = new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(
          () => reject(new Error(`Only ${matchedCount}/${expectedMatchedClients} matched`)),
          10000
        );

        for (let i = 0; i < concurrency; i++) {
          void connectSocket(port, { Origin: 'http://localhost:5173' }).then(({ socket }) => {
            clients.push(socket);
            socket.once('match:found', ({ roomRef }) => {
              const list = matchedPairs.get(roomRef) ?? [];
              list.push(socket);
              matchedPairs.set(roomRef, list);
              matchedCount += 1;
              if (matchedCount === expectedMatchedClients) {
                clearTimeout(timeout);
                resolve();
              }
            });

            if (clients.length === concurrency) {
              for (const client of clients) {
                client.emit('queue:join');
              }
            }
          });
        }
      });

      await allExpectedMatched;

      expect(roomService.getActiveRoomCount()).toBe(expectedPairs);
      expect(matchmakingService.getQueueSize()).toBe(concurrency % 2);
      expect(matchedPairs.size).toBe(expectedPairs);

      // Verify real-time message delivery across every matched room concurrently
      const messageDeliveries: Promise<void>[] = [];
      for (const [roomRef, pair] of matchedPairs.entries()) {
        expect(pair.length).toBe(2);
        const [sender, receiver] = pair;
        const expectedText = `ping-${roomRef}`;

        messageDeliveries.push(
          new Promise<void>((resolve, reject) => {
            const t = setTimeout(() => reject(new Error(`Missing msg in ${roomRef}`)), 4000);
            receiver.once('chat:message', (msg) => {
              clearTimeout(t);
              expect(msg.content).toBe(expectedText);
              expect(msg.sender).toBe('stranger');
              resolve();
            });
            sender.emit('chat:send', {
              content: expectedText,
              clientMessageId: `cid-${roomRef}`,
            });
          })
        );
      }

      await Promise.all(messageDeliveries);

      // Disconnect all clients and verify zero leaked rooms/sessions
      for (const client of clients) {
        client.disconnect();
      }

      await new Promise((r) => setTimeout(r, 150));
      expect(roomService.getActiveRoomCount()).toBe(0);
      expect(matchmakingService.getQueueSize()).toBe(0);
      expect(sessionService.getActiveCount()).toBe(0);
    }
  );
});
