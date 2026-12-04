import assert from 'node:assert/strict';
import test from 'node:test';
import { publicMediaAssets, publicMediaRewrites, servedMediaPaths, publicMediaObjectKey } from '../lib/public-media.mjs';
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

test('all verified public assets rewrite to one exact origin only', () => {
  assert.deepEqual(publicMediaRewrites(undefined), []);
  const rewrites = publicMediaRewrites(origin);
  assert.equal(Object.keys(publicMediaAssets).length, 237);
  assert.equal(rewrites.length, 10);
  assert.deepEqual(rewrites.map(x => x.source), servedMediaPaths);
  assert.ok(rewrites.every(x => (x.source.startsWith('/media/') || x.source.startsWith('/og')) && x.destination === origin + x.source));
  assert.ok(rewrites.every(x => !x.source.includes('-07.') && !x.source.includes('/highlights/') && !x.source.includes('/generated-wedding/')));
  for (const invalid of ['http://dj-ys-media.johnnyc.workers.dev', origin+'/other', origin+'?x=1', origin+'.invalid', 'https://dj-ys-media.other.workers.dev', 'https://user@dj-ys-media.johnnyc.workers.dev', origin+':444'])
    assert.throws(() => publicMediaRewrites(invalid), /dedicated HTTPS/);
});
test('no listing, selected methods only and no R2 touches for unknown pathname or mutation', async () => {
  const f = fixture();
  for (const p of ['/', '/archive', '/media/archive/reel-999.mp4', '/media/archive/reel-%30%31.mp4', '/media/private/a', '/media/highlights/djys-arena-promo.mp4', path + '/'])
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

test('Arena uses exact keys and types; never share-cache MP4 ranges', async () => {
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
    const video = type === 'video/mp4';
    assert.equal(head.headers.get('cache-control'), video ? 'no-store' : 'public, max-age=3600');
    assert.equal(head.headers.get('vary'), 'Range');
    if (video) {
      assert.equal(head.headers.get('cdn-cache-control'), 'no-store');
      assert.equal(head.headers.get('vercel-cdn-cache-control'), 'no-store');
      const first = await worker.fetch(req('/media/' + key, {headers:{range:'bytes=0-1'}}), f);
      const later = await worker.fetch(req('/media/' + key, {headers:{range:'bytes=4-6'}}), f);
      assert.deepEqual([first,later].map(r => [r.status, r.headers.get('content-range'), r.headers.get('cache-control')]), [
        [206,'bytes 0-1/10','no-store'], [206,'bytes 4-6/10','no-store'],
      ]);
      assert.notEqual(await first.text(), await later.text());
    }
    assert.ok(f.calls.some(call => call[0] === 'head' && call[1] === 'djys/site-media/' + key));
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

test('the verified R2 catalog covers new videos, their unique posters and social images', () => {
  for (const [key, mime] of [
    ['/media/highlights/djys-arena-promo.mp4','video/mp4'],
    ['/media/highlights/djys-tcl-activation.mp4','video/mp4'],
    ['/media/highlights/djys-arena-promo-poster.jpg','image/jpeg'],
    ['/media/highlights/djys-tcl-activation-poster.jpg','image/jpeg'],
    ['/og-sports.jpg','image/jpeg'], ['/og.png','image/png'],
  ]) assert.equal(publicMediaAssets[key],mime,key);
});

test('social assets retain the R2 key but stay app-served until the origin permit is verified', async () => {
  const f=fixture();
  assert.equal(publicMediaObjectKey('/og-sports.jpg'),'djys/site-media/social/og-sports.jpg');
  const r=await worker.fetch(req('/og-sports.jpg',{method:'HEAD'}),f);
  assert.equal(r.status,404);
  assert.deepEqual(f.calls,[]);
});
