#!/usr/bin/env node
/**
 * Tiny static server for a built site, used by Playwright and Lighthouse CI.
 *   node scripts/serve.mjs [dir=dist] [port=4343]
 *
 * Behaves like Cloudflare Pages for what the tests need: "/path" → 308 to "/path/" when that
 * folder has an index.html, gzip for text, 404 page, and `POST /api/event` → 204 so the analytics
 * beacon has somewhere to go. Every other /api/* request returns 404 (V1's Pages Functions don't run here).
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { createGzip } from 'node:zlib';

const root = resolve(process.argv[2] ?? 'dist');
const port = Number(process.argv[3] ?? 4343);

if (!existsSync(join(root, 'index.html'))) {
  console.error(`serve: ${root} has no index.html. Run the build first.`);
  process.exit(1);
}

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.yml': 'text/yaml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
};
const compressible = new Set(['.html', '.css', '.js', '.mjs', '.json', '.yml', '.svg', '.xml', '.txt']);

function send(req, res, file, status = 200) {
  const ext = extname(file);
  const headers = { 'content-type': types[ext] ?? 'application/octet-stream', 'cache-control': 'no-cache' };
  if (compressible.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
    res.writeHead(status, { ...headers, 'content-encoding': 'gzip', vary: 'accept-encoding' });
    createReadStream(file).pipe(createGzip()).pipe(res);
  } else {
    res.writeHead(status, { ...headers, 'content-length': statSync(file).size });
    createReadStream(file).pipe(res);
  }
}

function notFound(req, res) {
  const page = join(root, '404.html');
  if (existsSync(page)) return send(req, res, page, 404);
  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found');
}

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const path = decodeURIComponent(url.pathname);

  if (path.startsWith('/api/')) {
    if (path === '/api/event' && req.method === 'POST') {
      req.resume();
      return res.writeHead(204).end();
    }
    return notFound(req, res);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();

  const target = normalize(join(root, path));
  if (!target.startsWith(root)) return notFound(req, res);

  if (existsSync(target) && statSync(target).isDirectory()) {
    const index = join(target, 'index.html');
    if (!existsSync(index)) return notFound(req, res);
    if (!path.endsWith('/')) {
      return res.writeHead(308, { location: `${path}/${url.search}` }).end();
    }
    return send(req, res, index);
  }
  if (existsSync(target)) return send(req, res, target);
  return notFound(req, res);
}).listen(port, () => console.log(`serve: ${root} on http://localhost:${port}/`));
