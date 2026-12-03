import assert from 'node:assert/strict';
import test from 'node:test';
import { publicMediaAssets, publicMediaRewrites } from '../lib/public-media.mjs';
import worker from '../workers/public-media/worker.mjs';

const origin = 'https://dj-ys-media.johnnyc.workers.dev';
const path = '/media/archive/reel-01.mp4';
const bytes = '0123456789';
const meta = { size: bytes.length, etag: 'opaque', httpEtag: '"opaque"', uploaded: new Date(0) };
function fixture() {
  const calls = [];
  const MEDIA = {
    async head(key) { calls.push(['head', key]); return meta; },
    async get(key, options) {
      calls.push(['get', key, options]);
      const range = options.range;
      const body = range ? bytes.slice(range.offset, range.offset + range.length) : bytes;
      return { body };
    },
  };
  return { MEDIA, calls };
}
function req(uri = path, options) { return new Request(origin + uri, options); }

test('only six exact archives and four Arena assets can rewrite, for one exact origin only', () => {
  assert.deepEqual(publicMediaRewrites(undefined), []);
  const rewrites = publicMediaRewrites(origin);
  assert.equal(rewrites.length, 10);
  assert.deepEqual(rewrites.map(x => x.source), Object.keys(publicMediaAssets));
  assert.ok(rewrites.every(x => x.source.startsWith('/media/') && x.destination === origin + x.source));
  assert.ok(!rewrites.some(x => x.source.includes('-07.')));
  for (const invalid of ['http://dj-ys-media.johnnyc.workers.dev', origin+'/other', origin+'?x=1', origin+'.invalid', 'https://dj-ys-media.other.workers.dev', 'https://user@dj-ys-media.johnnyc.workers.dev', origin+':444'])
    assert.throws(() => publicMediaRewrites(invalid), /dedicated HTTPS/);
});
test('no listing, selected methods only and no R2 touches for unknown pathname or mutation', async () => {
  const f = fixture();
  for (const p of ['/', '/archive', '/media/archive/reel-07.mp4', '/media/archive/reel-%30%31.mp4', '/media/private/a', path + '/'])
    assert.equal((await worker.fetch(req(p), f)).status, 404);
  for (const method of ['POST', 'PUT', 'DELETE', 'OPTIONS'])
    assert.equal((await worker.fetch(req(path, {method}), f)).status, 405);
  assert.deepEqual(f.calls, []);
});
test('HEAD does not read bytes; GET reads only the exact key with safe MIME and digest', async () => {
  const f = fixture();
  const key = 'djys/site-media/archive/reel-01.mp4';
  const head = await worker.fetch(req(path, {method:'HEAD', headers:{range:'bytes=1-2'}}), f);
  assert.equal(head.status, 200);
  assert.equal(head.headers.get('content-length'), '10');
  assert.equal(await head.text(), '');
  assert.deepEqual(f.calls, [['head', key]]);
  const full = await worker.fetch(req(), f);
  assert.equal(full.status, 200);
  assert.equal(full.headers.get('content-type'), 'video/mp4');
  assert.equal(full.headers.get('etag'), '"opaque"');
  assert.equal(await full.text(), bytes);
  assert.deepEqual(f.calls.at(-1), ['get', key, {onlyIf:{etagMatches:'opaque'}}]);
});
test('bounded, open-ended, suffix and clamped ranges stream only matching R2 bytes', async () => {
  for (const [range, contentRange, expected, offset, length] of [
    ['bytes=2-4', 'bytes 2-4/10', '234', 2, 3], ['bytes=7-', 'bytes 7-9/10', '789', 7, 3],
    ['bytes=-2', 'bytes 8-9/10', '89', 8, 2], ['bytes=8-999', 'bytes 8-9/10', '89', 8, 2],
    ['bytes=-99', 'bytes 0-9/10', bytes, 0, 10],
  ]) {
    const f = fixture();
    const res = await worker.fetch(req(path,{headers:{range}}), f);
    assert.equal(res.status, 206);
    assert.equal(res.headers.get('content-range'), contentRange);
    assert.equal(res.headers.get('content-length'), String(length));
    assert.equal(await res.text(), expected);
    assert.deepEqual(f.calls.at(-1)[2].range, {offset,length});
  }
});
test('unsatisfiable and unsupported ranges do not fetch a body, stale If-Range gives the whole asset', async () => {
  const f = fixture();
  for (const range of ['bytes=10-', 'bytes=-0', 'bytes=2-1','bytes=3-4,7-9','objects=1-2']) {
    const result = await worker.fetch(req(path,{headers:{range}}), f);
    assert.equal(result.status, 416);
    assert.equal(result.headers.get('content-range'), 'bytes */10');
  }
  assert.equal(f.calls.filter(x=>x[0]==='get').length, 0);
  const stale = await worker.fetch(req(path,{headers:{range:'bytes=0-1','if-range':'"stale"'}}), f);
  assert.equal(stale.status, 200);
  assert.equal(await stale.text(), bytes);
});

test('Arena uses exact keys and types; cache only successful public reads for one hour', async () => {
  const f = fixture();
  for (const [key, type] of [
    ['arena-hero-original-720.mp4', 'video/mp4'],
    ['arena-hero-original-1080.mp4', 'video/mp4'],
    ['arena-hero-poster.jpg', 'image/jpeg'],
    ['dj-ys-arena-captions.vtt', 'text/vtt; charset=utf-8'],
  ]) {
    const head = await worker.fetch(req('/media/' + key, {method:'HEAD'}), f);
    assert.equal(head.status, 200);
    assert.equal(head.headers.get('content-type'), type);
    assert.equal(head.headers.get('cache-control'), 'public, max-age=3600');
    assert.deepEqual(f.calls.at(-1), ['head', 'djys/site-media/' + key]);
  }
  const unknown = await worker.fetch(req('/media/arena-hero-original-1440.mp4'), f);
  assert.equal(unknown.status, 404);
  assert.equal(unknown.headers.get('cache-control'), 'no-store');
  const missing = await worker.fetch(req('/media/arena-hero-original-720.mp4'), { MEDIA: {
    head: async () => null,
  }});
  assert.equal(missing.status, 404);
  assert.equal(missing.headers.get('cache-control'), 'no-store');
});
