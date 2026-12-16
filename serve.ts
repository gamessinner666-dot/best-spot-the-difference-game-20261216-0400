// Lightweight offline static server for playing MATCHCUT locally.
import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameDir = fileURLToPath(new URL('./game', import.meta.url));
const port = Number(process.env.PORT || 8080);

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const server = createServer((req, res) => {
  const rawUrl = (req.url || '/').split('?')[0] || '/';
  const rel = rawUrl === '/' ? 'index.html' : rawUrl.replace(/^\/+/, '');
  const full = normalize(join(gameDir, rel));
  if (full !== gameDir && !full.startsWith(gameDir + sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  try {
    if (!statSync(full).isFile()) throw new Error('not file');
    const body = readFileSync(full);
    res.writeHead(200, { 'Content-Type': MIME[extname(full).toLowerCase()] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`MATCHCUT ready at http://127.0.0.1:${port}/`);
});
