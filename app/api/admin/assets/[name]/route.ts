import { getFileBucket } from '@/db';
import { requireAdminApi } from '@/lib/admin-auth';
import { hasStaffCapability } from '@/lib/authorization';
import { isPrivateAssetName, privateAssetObjectKey } from '@/lib/private-assets';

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
