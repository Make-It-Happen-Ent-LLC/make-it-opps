import { getFileBucket } from '@/db';
import { requireAdminApi } from '@/lib/admin-auth';
import { hasStaffCapability } from '@/lib/authorization';
import { isPrivateAssetName, privateAssetObjectKey } from '@/lib/private-assets';
import { readNeonObject } from '@/lib/neon-storage';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ name: string }> };

function secureHeaders() {
  return new Headers({
    'cache-control': 'private, no-store, max-age=0',
    'cross-origin-resource-policy': 'same-origin',
    'referrer-policy': 'no-referrer',
    'x-content-type-options': 'nosniff',
    'accept-ranges': 'bytes',
  });
}

export async function GET(request: Request, { params }: Props) {
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;
  if (!hasStaffCapability(auth.role, 'snapshot.content')) {
    return new Response('Access denied.', { status: 403, headers: secureHeaders() });
  }
  const { name } = await params;
  if (!isPrivateAssetName(name)) return new Response('Asset not found.', { status: 404, headers: secureHeaders() });

  try {
    if (process.env.DATABASE_URL) {
      let object;
      try { object = await readNeonObject(privateAssetObjectKey(name), request.headers.get('range') ?? undefined); }
      catch (error) {
        if (error instanceof Error && /NoSuchKey|NotFound/i.test(error.name)) {
          return new Response('Asset not found.', { status: 404, headers: secureHeaders() });
        }
        throw error;
      }
      if (!object.Body) return new Response('Asset not found.', { status: 404, headers: secureHeaders() });
      const headers = secureHeaders();
      headers.set('content-type', object.ContentType ?? 'application/octet-stream');
      headers.set('content-disposition', `inline; filename="${name}"`);
      if (object.ETag) headers.set('etag', object.ETag);
      if (object.ContentLength !== undefined) headers.set('content-length', String(object.ContentLength));
      if (object.ContentRange) headers.set('content-range', object.ContentRange);
      return new Response(object.Body.transformToWebStream(), { status: object.ContentRange ? 206 : 200, headers });
    }
    const object = await getFileBucket().get(privateAssetObjectKey(name), { range: request.headers });
    if (!object) return new Response('Asset not found.', { status: 404, headers: secureHeaders() });
    const headers = secureHeaders();
    object.writeHttpMetadata(headers);
    headers.set('cache-control', 'private, no-store, max-age=0');
    headers.set('content-disposition', `inline; filename="${name}"`);
    headers.set('etag', object.httpEtag);

    let status = 200;
    const rangeOffset = object.range && 'offset' in object.range ? object.range.offset : undefined;
    const rangeLength = object.range && 'length' in object.range ? object.range.length : undefined;
    if (request.headers.has('range') && typeof rangeOffset === 'number' && typeof rangeLength === 'number') {
      status = 206;
      headers.set('content-length', String(rangeLength));
      headers.set('content-range', `bytes ${rangeOffset}-${rangeOffset + rangeLength - 1}/${object.size}`);
    } else {
      headers.set('content-length', String(object.size));
    }
    return new Response(object.body, { status, headers });
  } catch (error) {
    console.error('Private asset retrieval failed', error);
    return new Response('The private asset is temporarily unavailable.', { status: 503, headers: secureHeaders() });
  }
}
