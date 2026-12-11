import { spawn, spawnSync } from 'child_process';

async function waitForUrl(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function killTree(child) {
  if (!child || child.pid === undefined) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
      stdio: 'ignore',
    });
  } else {
    child.kill('SIGTERM');
  }
}

const serverProc = spawn('node', ['apps/server/dist/server.js'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    PORT: '4000',
    NODE_ENV: 'test',
    CLIENT_URL: 'http://localhost:5173',
    ALLOWED_ORIGINS: 'http://localhost:5173',
    MAX_CONNECTIONS_PER_IP: '100',
  },
});

const clientProc = spawn(
  'node',
  ['node_modules/vite/bin/vite.js', 'preview', 'apps/client', '--port', '5173'],
  {
    stdio: 'inherit',
    env: process.env,
  }
);

let exitCode = 1;
try {
  await Promise.all([
    waitForUrl('http://localhost:4000/health'),
    waitForUrl('http://localhost:5173'),
  ]);

  const result = spawnSync('npx', ['playwright', 'test'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      E2E_EXTERNAL_SERVERS: '1',
    },
  });
  exitCode = result.status ?? 1;
} finally {
  killTree(clientProc);
  killTree(serverProc);
}

process.exit(exitCode);
