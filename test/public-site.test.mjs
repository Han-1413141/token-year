import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { ModelReel } from '../public/reel.js';
import { boardOrigin } from '../public/site.js';
import { discoveryFiles, publicPage } from '../scripts/public-site.mjs';
import worker from '../worker/index.js';

const read = name => readFileSync(new URL('../public/' + name, import.meta.url), 'utf8');
const pages = [
  ['index.html', '/', 'WebPage'],
  ['portraits.html', '/portraits', 'ImageGallery'],
];

test('the sitemap, previews and structured data identify only the two public pages', () => {
  const urls = Array.from(discoveryFiles['sitemap.xml'].matchAll(/<loc>([^<]+)<\/loc>/g), m => m[1]);
  assert.deepEqual(urls, pages.map(([, path]) => boardOrigin + path));
  assert.ok(discoveryFiles['robots.txt'].includes('Sitemap: ' + boardOrigin + '/sitemap.xml'));
  assert.match(discoveryFiles['robots.txt'], /User-agent: \*\nDisallow: \/api\//);
  assert.doesNotMatch(discoveryFiles['llms.txt'], /\/api\/|\/research\/|\.entry\.json/);
  for (const [name, path, type] of pages) {
    const html = publicPage(name, read(name));
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
    assert.equal(data['@type'], type);
    assert.equal(data.url, boardOrigin + path);
    assert.equal(data.isPartOf.url, boardOrigin + '/');
    assert.ok(html.includes(`<link rel="canonical" href="${data.url}">`));
    assert.ok(html.includes(`<meta property="og:url" content="${data.url}">`));
    assert.ok(html.includes(`<meta name="twitter:image" content="${data.image}">`));
    assert.ok(html.includes(`<meta name="description" content="${data.description}">`));
    assert.equal(html.match(/<title>/g).length, 1);
  }
});

test('without scripts the setup guide and all approved illustrations remain accessible', () => {
  const home = publicPage('index.html', read('index.html'));
  assert.ok(home.includes(`data-report-origin="${boardOrigin}"`));
  assert.match(home, /<noscript>[^]*npm ci[^]*npm start[^]*href="\/portraits"[^]*<\/noscript>/);
  const gallery = publicPage('portraits.html', read('portraits.html'));
  const links = Array.from(gallery.matchAll(/<a href="\/([^"]+\.webp)">/g), m => m[1]);
  const approved = [...ModelReel.classicKeys, ...ModelReel.publishedVariants];
  assert.equal(links.length, 60);
  assert.deepEqual(links, approved.map(ModelReel.siteAsset));
});

test('research preview and all API responses opt out of indexing', async () => {
  assert.match(read('research/index.html'), /<meta name="robots" content="noindex, nofollow">/);
  for (const path of ['board', 'identity', 'research', 'peers', 'community', 'unknown']) {
    const res = await worker.fetch(new Request(boardOrigin + '/api/' + path, { method: 'OPTIONS' }), {});
    assert.equal(res.headers.get('X-Robots-Tag'), 'noindex, nofollow');
  }
});
