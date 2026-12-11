# Driftline — Security & Privacy Policy Architecture

## 1. Threat Model & Mitigations

| Vector | Mitigation |
| :--- | :--- |
| **Sender Spoofing** | Server binds `sessionId` to `socket.data` on connection. Client-supplied sender IDs are ignored/rejected. |
| **XSS / Script Injection** | Server validates and strips unsafe control characters with Zod; React renders all chat text as escaped text nodes (`dangerouslySetInnerHTML` is never used). |
| **CSRF / Unauthorized Origins** | Express CORS and Socket.IO `allowRequest` enforce strict origin allowlisting from `ALLOWED_ORIGINS`. |
| **Message Flooding / DoS** | Socket.IO `maxHttpBufferSize` (16 KB) + per-message char limit (1000 chars) + per-session sliding window rate limits + Express `express-rate-limit`. |
| **Connection Exhaustion** | In-memory concurrent socket cap per hashed IP (`MAX_CONNECTIONS_PER_IP`), preventing single-source socket flooding while storing zero raw IPs. |
| **Matchmaking Race Conditions** | Synchronous state transitions (`idle` / `searching` / `matched`), single-room invariant, self-match prevention, and idempotent duplicate event protection (`clientMessageId` cache & `next` cooldown). |
| **Data Leaks / Forensics** | Messages are never persisted to MongoDB or disk, never logged by `logger.ts`, and purged from React state upon conversation end. |

---

## 2. Report Storage & Retention Policy

When a user submits a safety report (either via Socket.IO during/immediately after a chat, or via `POST /api/reports`):
- **Stored fields**:
  - `reportId` (UUIDv4)
  - `reason` (`spam` | `harassment` | `inappropriate_content` | `suspicious_activity` | `other`)
  - `explanation` (optional, trimmed, max 500 chars)
  - `incidentRef` (opaque HMAC-derived or random temporary room reference, non-reversible to IP or user)
  - `submittedAt` (UTC timestamp)
  - `metadata` (`source`: `'socket' | 'http'`, `appVersion`: string)
- **Never stored**: Chat transcripts, message contents, IP addresses, browser fingerprints, or persistent user identifiers.
- **Access restriction**: No public `GET /api/reports` endpoint exists. Reports are write-only from the application tier and accessible only via authenticated MongoDB Atlas IAM / database roles.
- **Retention**: A MongoDB TTL index on `expiresAt` automatically deletes every report **30 days** after creation (`expireAfterSeconds: 0` on `expiresAt = submittedAt + 30 days`).
