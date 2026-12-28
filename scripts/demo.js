// Serves the repo so the demo page can load dist/ and UIkit's JavaScript.
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { root } from './compile.js';

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const port = Number(process.env.PORT ?? 4400);

http
  .createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (pathname === '/') return res.writeHead(302, { location: '/demo/index.html' }).end();
    const file = path.join(root, path.normalize(decodeURIComponent(pathname)));
    const type = types[path.extname(file)];
    if (!type || !file.startsWith(root + path.sep)) return res.writeHead(404).end();
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  })
  .listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
