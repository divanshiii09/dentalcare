#!/usr/bin/env node
/**
 * Tiny static server for a built site, used by Playwright and Lighthouse CI.
 *   node scripts/serve.mjs [dir=dist] [port=4343]
 *
 * Behaves like the site's static output on Vercel (with `"trailingSlash": true`) for what the tests need:
 *   - "/path" (no trailing slash, no file extension) → 308 to "/path/", query kept; files are served as is;
 *   - unknown paths → the built 404.html with status 404; gzip for text; GET/HEAD only for pages.
 *   - /api/* → 404: Vercel Functions (V1's booking/slots) don't run here; tests stub them with page.route().
 *   - Vercel Web Analytics routes (/_vercel/insights/*): an empty stand-in script and 204 for anything sent,
 *     so analytics can run without 404s. The stand-in doesn't drain `window.vaq`, so tests can read it.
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
    req.resume();
    return notFound(req, res);
  }
  if (path.startsWith('/_vercel/insights/')) {
    req.resume();
    if (req.method === 'GET' && path.endsWith('.js')) {
      const body = '/* serve.mjs: local stand-in for Vercel Web Analytics (the real script exists only on Vercel). */\n';
      return res.writeHead(200, { 'content-type': types['.js'], 'cache-control': 'no-cache', 'content-length': Buffer.byteLength(body) }).end(body);
    }
    return res.writeHead(req.method === 'POST' ? 204 : 404).end();
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();

  const target = normalize(join(root, path));
  if (!target.startsWith(root)) return notFound(req, res);

  const isFile = existsSync(target) && statSync(target).isFile();
  if (!isFile && !path.endsWith('/') && !extname(path)) {
    return res.writeHead(308, { location: `${path}/${url.search}` }).end();
  }
  if (isFile) return send(req, res, target);
  const index = join(target, 'index.html');
  if (path.endsWith('/') && existsSync(index)) return send(req, res, index);
  return notFound(req, res);
}).listen(port, () => console.log(`serve: ${root} on http://localhost:${port}/`));
