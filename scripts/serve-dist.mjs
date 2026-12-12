/**
 * Servidor estático mínimo solo para E2E (Playwright).
 *
 * `astro preview` en Astro 7 se demoniza (el proceso padre sale) y Playwright
 * interpreta esa salida como "servidor muerto". Este servidor queda en
 * primer plano, trae URLs limpias tipo Astro (/docs/components/button/ ->
 * index.html) y sirve el 404 real del sitio — sin dependencias nuevas.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`)) ?? args[args.indexOf(`--${name}`)];
  if (!hit) return fallback;
  return hit.includes('=') ? hit.split('=')[1] : args[args.indexOf(hit) + 1] ?? fallback;
};
const PORT = Number(opt('port', '4322'));
const HOST = opt('host', '127.0.0.1');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};

function resolveFile(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  let fsPath = path.join(DIST, decoded);
  if (!fsPath.startsWith(DIST)) return null;
  if (fs.existsSync(fsPath) && fs.statSync(fsPath).isDirectory()) {
    fsPath = path.join(fsPath, 'index.html');
  } else if (!fs.existsSync(fsPath) && !path.extname(fsPath) && fs.existsSync(`${fsPath}.html`)) {
    fsPath = `${fsPath}.html`;
  }
  return fsPath;
}

const server = http.createServer((req, res) => {
  const fsPath = resolveFile(req.url ?? '/');
  const notFound = path.join(DIST, '404.html');
  if (fsPath && fs.existsSync(fsPath) && fs.statSync(fsPath).isFile()) {
    const type = MIME[path.extname(fsPath)] ?? 'application/octet-stream';
    res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' });
    fs.createReadStream(fsPath).pipe(res);
  } else {
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    if (fs.existsSync(notFound)) fs.createReadStream(notFound).pipe(res);
    else res.end('404');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[serve-dist] http://${HOST}:${PORT} sirviendo dist/`);
});
