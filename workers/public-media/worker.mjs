import { publicMediaAssets } from '../../lib/public-media.mjs';

function byteRange(value, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(value);
  if (!match || (!match[1] && !match[2]) || size === 0) return null;
  const a = match[1] ? Number(match[1]) : undefined;
  const b = match[2] ? Number(match[2]) : undefined;
  if ((a !== undefined && !Number.isSafeInteger(a)) || (b !== undefined && !Number.isSafeInteger(b))) return null;
  if (a === undefined) return b > 0 ? { offset: Math.max(0, size - b), length: Math.min(b, size) } : null;
  if (a >= size || (b !== undefined && b < a)) return null;
  return { offset: a, length: Math.min(b ?? size - 1, size - 1) - a + 1 };
}

function missing() {
  return new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } });
}

const publicMediaWorker = {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (!Object.hasOwn(publicMediaAssets, pathname)) return missing();
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { allow: 'GET, HEAD', 'cache-control': 'no-store' } });
    }
    const key = 'djys/site-media/' + pathname.slice('/media/'.length);
    const meta = await env.MEDIA.head(key);
    if (!meta) return missing();
    const video = publicMediaAssets[pathname] === 'video/mp4';
    // Vercel's external rewrite cache can replay the first 206 for unrelated ranges.
    // Do not share-cache media with byte ranges; images can still be cached.
    const headers = new Headers({
      'accept-ranges': 'bytes',
      'cache-control': video ? 'no-store' : 'public, max-age=3600',
      'vary': 'Range',
      'content-type': publicMediaAssets[pathname],
      'content-length': String(meta.size),
      'x-content-type-options': 'nosniff',
    });
    if (video) {
      headers.set('CDN-Cache-Control', 'no-store');
      headers.set('Vercel-CDN-Cache-Control', 'no-store');
    }
    headers.set('etag', meta.httpEtag);
    headers.set('last-modified', meta.uploaded.toUTCString());
    // Range applies only to GET; unsupported or stale If-Range requests get the full object.
    const requested = request.method === 'GET' ? request.headers.get('range') : null;
    const ifRange = request.headers.get('if-range');
    const partial = requested !== null && (!ifRange || ifRange === meta.httpEtag || ifRange === headers.get('last-modified'));
    if (request.method === 'HEAD') return new Response(null, { headers });
    const range = partial ? byteRange(requested, meta.size) : undefined;
    if (partial && !range) {
      return new Response(null, { status: 416, headers: {
        'accept-ranges': 'bytes', 'content-range': 'bytes */' + meta.size, 'cache-control': 'no-store',
      } });
    }
    const object = await env.MEDIA.get(key, {
      onlyIf: { etagMatches: meta.etag },
      ...(range ? { range } : {}),
    });
    if (!object) return missing();
    if (!('body' in object)) return new Response(null, { status: 503, headers: {
      'cache-control': 'no-store', 'retry-after': '1',
    } });
    if (range) {
      headers.set('content-range', 'bytes ' + range.offset + '-' + (range.offset + range.length - 1) + '/' + meta.size);
      headers.set('content-length', String(range.length));
    }
    return new Response(object.body, { status: range ? 206 : 200, headers });
  },
};

export default publicMediaWorker;
