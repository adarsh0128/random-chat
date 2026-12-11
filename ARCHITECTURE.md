# Driftline — System Architecture & Engineering Roadmap

**Driftline** is a production-ready, anonymous random stranger text-chat platform designed for 10–50+ concurrent users on a single stateful Node.js backend instance with zero persistent message or user identity storage.

---

## 1. Core Architectural Principles

1. **Zero Persistent Identity & Zero Chat History**:
   - No login, registration, email/phone verification, cookies for tracking, or user profiles.
   - Server assigns a cryptographically random ephemeral `sessionId` (`crypto.randomBytes(24).toString('base64url')`) per active Socket.IO connection.
   - Private `sessionId` values are **never** broadcast to other participants or logged alongside message content.
   - Chat messages exist **only in transit** over Socket.IO and in active browser memory; clearing the room or ending a chat purges messages from client state immediately.
2. **Single-Instance In-Memory Matchmaking**:
   - Matchmaking queue, active sessions, and temporary 1-to-1 rooms live strictly in server memory (`Map` / `Set` structures).
   - No Redis is used; deployment targets 1 Render Web Service instance.
   - All matchmaking transitions are synchronous and atomic on the Node.js event loop, guarded by per-session state machines (`idle` -> `searching` -> `matched`).
3. **Restricted Durable Storage (MongoDB Atlas)**:
   - MongoDB is used **exclusively** for safety report records (`Report` collection).
   - No chat logs, conversation transcripts, room histories, or IP addresses are stored in MongoDB.
   - Reports carry an automatic **30-day TTL retention index** (`expireAfterSeconds: 2592000`) and have **no public read API**.

---

## 2. High-Level System Topology

```text
+---------------------------+          HTTPS / WSS           +-------------------------------+
|  React + Vite Frontend    | <----------------------------> |  Express + Socket.IO Server   |
|  (Vercel Static + SPA)    |   CORS + Origin Allowlist      |  (Render Web Service, 1 inst) |
+---------------------------+                                +-------------------------------+
                                                                    |               |
                                                            In-Memory Only     MongoDB Atlas
                                                            - Sessions         - Reports only
                                                            - Match Queue      - 30-day TTL
                                                            - Active Rooms     - Write-only API
```

---

## 3. Session & Matchmaking State Machine

```text
                  join_queue
   [idle] -------------------------> [searching]
     ^                                    |
     |   leave_queue / disconnect         | atomic pairWithRandomPartner()
     +<-----------------------------------+
     |                                    v
     |   disconnect / partner_left    [matched]
     +<-----------------------------------+
                                          |
                              next_stranger (atomic)
                              -> tear down old room
                              -> notify partner ('partner_left')
                              -> re-enter [searching]
```

### Race-Condition & Duplicate-Matching Prevention
- **Single-room invariant**: A session can hold at most one `roomId`. Entering the queue while already `matched` or `searching` is rejected or idempotently ignored.
- **Atomic pairing**: `matchmakingService.tryMatch()` runs synchronously without `await` between picking two distinct connected `searching` sessions, removing both from the queue, creating the room, and transitioning both to `matched`.
- **Self-match guard**: Candidate filtering strictly excludes `candidateSessionId === sessionId` and verifies both sockets are still connected (`io.sockets.sockets.has(socketId)`).
- **Duplicate click protection**: Rapid `next_stranger` or `queue:join` emits check current state and a short per-session cooldown (`nextCooldownMs`) so duplicate clicks cannot spawn ghost rooms or double-notify partners.
- **Stale cleanup sweep**: A periodic background interval (`cleanup.ts`) evicts disconnected or stale sessions, empty rooms, and expired recent-incident tokens.

---

## 4. Typed Socket.IO Event Contract

### Client -> Server Events
| Event | Payload | Purpose |
| :--- | :--- | :--- |
| `queue:join` | `undefined` (optional ack) | Enter matchmaking queue |
| `queue:leave` | `undefined` (optional ack) | Cancel matchmaking search |
| `chat:send` | `{ content: string; clientMessageId: string }` + Ack | Send text message to active room partner |
| `chat:typing` | `{ isTyping: boolean }` | Ephemeral typing indicator (not stored) |
| `chat:next` | `undefined` + Ack | Leave current room, notify partner, re-queue |
| `chat:disconnect` | `undefined` + Ack | End active chat and return to `idle` |
| `report:submit` | `{ reason, explanation? }` + Ack | Submit safety report for current or just-ended incident |

### Server -> Client Events
| Event | Payload | Purpose |
| :--- | :--- | :--- |
| `session:ready` | `{ connectedAt: number; onlineCount?: number }` | Confirm anonymous connection (no private sessionId leaked) |
| `queue:waiting` | `{ joinedAt: number }` | Confirm user is in matchmaking queue |
| `queue:cancelled` | `undefined` | Confirm queue search cancelled |
| `match:found` | `{ roomRef: string; matchedAt: number }` | Notify both strangers of match (opaque roomRef only) |
| `chat:message` | `{ id: string; sender: 'stranger'; content: string; timestamp: number }` | Deliver partner message |
| `chat:typing` | `{ isTyping: boolean }` | Deliver partner typing indicator |
| `chat:ended` | `{ reason: 'partner_left' \| 'partner_next' \| 'self_left' \| 'server_shutdown' }` | End current chat cleanly |
| `server:shutdown` | `{ message: string }` | Notify users before graceful restart clears memory |
| `error:event` | `{ code: string; message: string }` | Structured non-sensitive error notification |

---

## 5. Security Architecture

- **Transport & Headers**: `helmet` security headers, strict CORS allowlist (`ALLOWED_ORIGINS`), Socket.IO `allowRequest` origin check.
- **No Trust in Client Identity**: Sender identity is always derived from `socket.data.sessionId` on the server.
- **Input Validation & XSS Prevention**: Zod schemas validate all REST and Socket payloads; messages are bounded (max 1000 chars / 4KB Socket buffer), stripped of null/control bytes, and rendered strictly as plain text in React.
- **Abuse & Rate Protection**:
  - Express rate limiting on HTTP routes (`/api/reports`).
  - Per-socket sliding-window rate limits on messages (`chat:send`), typing indicators, queue joins, and report submissions.
  - Configurable per-IP concurrent connection cap (`MAX_CONNECTIONS_PER_IP`) hashed in memory so raw IPs are never stored or exposed.
- **Privacy-Conscious Logging**: `logger.ts` never logs message content, user IP addresses, or private session tokens in production logs.

---

## 6. Engineering Roadmap

1. **Phase 1**: Architecture & security documentation (`ARCHITECTURE.md`, `SECURITY.md`).
2. **Phase 2**: Monorepo workspace setup (`package.json`, `apps/client`, `apps/server`, TypeScript configs, `.env.example`).
3. **Phase 3–4**: Backend core (env validation, Mongoose `Report` model, Express app, middleware, REST health & report routes).
4. **Phase 5–9**: Anonymous session service, in-memory matchmaking & room services, Socket.IO typed handlers, Next/Disconnect flows, reporting, and cleanup worker.
5. **Phase 10**: React + Vite + Tailwind + shadcn/ui frontend (`Home`, `Chat`, `Privacy`, `Terms`, `Safety` pages, modular components, hooks, context, Socket.IO & API services).
6. **Phase 11**: Automated testing with Vitest (unit/integration + `mongodb-memory-server`) and Playwright (2-context E2E user journey, mobile responsiveness, and 10 / 25 / 50 concurrent user load & matchmaking tests).
7. **Phase 12**: Render (`render.yaml`) and Vercel (`vercel.json`) deployment configuration and final documentation (`README.md`, `DEPLOYMENT.md`).
