/**
 * Levanta dist/ en :4322, corre pa11y-ci contra el build y apaga el servidor.
 * Uso: pnpm build && pnpm run test:a11y [-- --reporter json]
 * (los args extra se pasan tal cual a pa11y-ci)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 4322;
const BASE = `http://127.0.0.1:${PORT}`;

if (!fs.existsSync(path.join(ROOT, 'dist', 'index.html'))) {
  console.error('[a11y] No existe dist/index.html. Corre primero: pnpm build');
  process.exit(2);
}

const server = spawn(
  process.execPath,
  [path.join(ROOT, 'scripts', 'serve-dist.mjs'), '--port', String(PORT), '--host', '127.0.0.1'],
  { stdio: 'ignore' },
);

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`${BASE}/`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('el servidor local no respondió');
}

try {
  await waitForServer();
} catch (err) {
  console.error('[a11y]', err.message);
  server.kill('SIGTERM');
  process.exit(2);
}

const extra = process.argv.slice(2);
if (extra[0] === '--') extra.shift();
const child = spawn('pnpm', ['exec', 'pa11y-ci', ...extra], {
  cwd: ROOT,
  stdio: 'inherit',
  shell: true,
});

child.on('exit', (code) => {
  server.kill('SIGTERM');
  process.exit(code ?? 1);
});
child.on('error', (err) => {
  console.error('[a11y]', err.message);
  server.kill('SIGTERM');
  process.exit(1);
});
