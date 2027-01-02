// Local preview: public assets, the named album portraits and an ephemeral database.
import { albums, portrait } from '../public/awards.js';
import { ModelReel } from '../public/reel.js';
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/index.js';
import { discoveryFiles, publicPage } from './public-site.mjs';

const sqlite = new DatabaseSync(':memory:');
sqlite.exec(
  ['0001', '0002', '0003', '0004', '0005', '0006', '0007', '0008', '0009']
    .map((name) => readFileSync(new URL('../migrations/' + name + '.sql', import.meta.url), 'utf8'))
    .join('\n'),
);
const DB = {
  prepare(sql) {
    const q = sqlite.prepare(sql);
    return { q, args: [], bind: (...args) => ({ q, args }) };
  },
  async batch(statements) {
    sqlite.exec('BEGIN');
    try {
      const results = statements.map(({ q, args }) => ({ results: q.all(...args) }));
      sqlite.exec('COMMIT');
      return results;
    } catch (err) {
      sqlite.exec('ROLLBACK');
      throw err;
    }
  },
};
const publicURL = new URL('../public/', import.meta.url);
const mime = {
  html: 'text/html; charset=UTF-8',
  js: 'text/javascript; charset=UTF-8',
  css: 'text/css',
  webp: 'image/webp',
  txt: 'text/plain; charset=UTF-8',
};
const files = new Map();
const discovery = new Map(Object.entries(discoveryFiles).map(([name, text]) => ['/' + name, text]));
for (const model of albums) {
  files.set('/' + portrait(model), new URL(`../classic/portrait-${model.toLowerCase()}.webp`, publicURL));
}
const pack = new URL('../local-portraits/', publicURL);
for (const key of ModelReel.publishedVariants) {
  files.set('/' + ModelReel.siteAsset(key), new URL(key + '.webp', pack));
}
for (const sub of ['', 'art/', 'research/']) {
  for (const f of readdirSync(new URL(sub, publicURL), { withFileTypes: true })) {
    if (!f.isFile() || !Object.hasOwn(mime, f.name.split('.').pop())) continue;
    files.set('/' + sub + f.name, new URL(sub + f.name, publicURL));
  }
}
const port = Number(process.env.PORT || 4326),
  host = '127.0.0.1';
const server = createServer(async (req, res) => {
  try {
    if (req.headers.host !== host + ':' + port) {
      res.writeHead(403);
      res.end();
      return;
    }
    const url = new URL('http://' + host + ':' + port + req.url);
    if (['/api/board', '/api/peers', '/api/research', '/api/identity', '/api/community'].includes(url.pathname)) {
      const init = { headers: req.headers, method: req.method };
      if (req.headers['transfer-encoding'] || Number(req.headers['content-length']) > 0) {
        init.body = Readable.toWeb(req);
        init.duplex = 'half';
      }
      const reply = await worker.fetch(new Request(url, init), { DB });
      res.writeHead(reply.status, Object.fromEntries(reply.headers));
      res.end(Buffer.from(await reply.arrayBuffer()));
      return;
    }
    if (url.pathname === '/portraits/credits.json' && ['GET', 'HEAD'].includes(req.method)) {
      const credits = JSON.parse(readFileSync(new URL('credits.json', pack), 'utf8'));
      res.writeHead(200, { 'Content-Type': 'application/json; charset=UTF-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(credits, ModelReel.publishedVariants, 2));
      return;
    }
    if (discovery.has(url.pathname) && ['GET', 'HEAD'].includes(req.method)) {
      const type = url.pathname.endsWith('.xml') ? 'application/xml; charset=UTF-8' : mime.txt;
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
      res.end(discovery.get(url.pathname));
      return;
    }
    const path = url.pathname === '/portraits' ? '/portraits.html' :
      url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
    const target = files.get(path);
    if (!target || !['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, {
      'Content-Type': mime[target.pathname.split('.').pop()],
      'Cache-Control': 'no-store',
    });
    res.end(path === '/index.html' || path === '/portraits.html'
      ? publicPage(path.slice(1), readFileSync(target, 'utf8')) : readFileSync(target));
  } catch {
    res.writeHead(500);
    res.end();
  }
});
server.listen(port, host, () => console.log(`本地预览 http://${host}:${port}/ · 测试榜重启清空`));
