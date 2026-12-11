# Deployment Guide — Render + Vercel + MongoDB Atlas

Driftline runs as a decoupled frontend on **Vercel** and a single-instance stateful WebSocket backend on **Render**, backed optionally by **MongoDB Atlas** solely for safety report storage.

> [!IMPORTANT]
> **Single Backend Instance Required**: Matchmaking queues and active 1-on-1 rooms are stored in server memory without Redis. Keep Render configured to **1 instance** (do not enable horizontal autoscaling).

---

## 1. MongoDB Atlas Setup (Reports Only)

1. Create a free/shared M0 cluster in MongoDB Atlas.
2. Create a dedicated database user with read/write access **only** to the `driftline` database (`reports` collection).
3. Restrict Network Access to Render's outbound IPs (or configure private networking / Atlas IP allowlist as needed).
4. Copy the connection string (`MONGODB_URI`).
   - Only `Report` records are stored in MongoDB, and each document expires automatically after **30 days** via a TTL index on `expiresAt`.

---

## 2. Backend Deployment on Render

1. Create a new **Web Service** in Render connected to this repository (or use `render.yaml` Blueprint).
2. Configure the service:
   - **Root Directory**: `apps/server`
   - **Runtime**: Node
   - **Build Command**: `npm install --include=dev && npm run build` (ensures TypeScript and `@types/*` devDependencies are installed even when `NODE_ENV=production` is set)
   - **Start Command**: `npm start`
   - **Health Check Path**: `/health`
   - **Instances**: `1`
3. Set Environment Variables on Render:
   - `NODE_ENV=production`
   - `CLIENT_URL=https://YOUR-VERCEL-APP.vercel.app`
   - `ALLOWED_ORIGINS=https://YOUR-VERCEL-APP.vercel.app`
   - `MONGODB_URI=mongodb+srv://...` (keep secret)
   - `MAX_CONNECTIONS_PER_IP=10`
   - `APP_VERSION=1.0.0`
4. Verify after deploy:
   - `GET https://YOUR-RENDER-BACKEND.onrender.com/health` returns `200 OK` with `"status": "healthy"` and `"reportStorage": "mongodb"`.

---

## 3. Frontend Deployment on Vercel

1. Import this repository into Vercel.
2. Configure Project Settings:
   - **Root Directory**: `apps/client`
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Set Environment Variables on Vercel (no secrets!):
   - `VITE_API_URL=https://YOUR-RENDER-BACKEND.onrender.com`
   - `VITE_SOCKET_URL=https://YOUR-RENDER-BACKEND.onrender.com`
4. SPA routing is handled automatically by `apps/client/vercel.json`, so refreshing `/chat`, `/privacy`, `/terms`, or `/safety` resolves cleanly.
5. After Vercel assigns your production domain, ensure `CLIENT_URL` and `ALLOWED_ORIGINS` on Render match that exact `https://...` origin (no trailing slash).
