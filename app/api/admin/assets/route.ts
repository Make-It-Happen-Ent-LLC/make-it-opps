import { getFileBucket } from '@/db';
import { hasStaffCapability } from '@/lib/authorization';
import { recordAudit } from '@/lib/audit';
import { isPrivateAssetName, privateAssetContentType, privateAssetObjectKey } from '@/lib/private-assets';
import { requireAdminApi } from '@/lib/admin-auth';
import { getNeonDb } from '@/db/neon';
import { auditEvents } from '@/db/neon-schema';
import { listNeonObjects, neonStorageWriter } from '@/lib/neon-storage';

export const dynamic = 'force-dynamic';

const MAX_ASSET_BYTES = 15 * 1024 * 1024;

export async function GET() {
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;
  if (!hasStaffCapability(auth.role, 'snapshot.content')) {
    return Response.json({ error: 'Asset library access denied.' }, { status: 403 });
  }

  try {
    if (process.env.DATABASE_URL) {
      const objects = await listNeonObjects('brand-archive/');
      const assets = objects.filter((o) => isPrivateAssetName(o.key.slice('brand-archive/'.length)))
        .map((o) => ({ name: o.key.slice('brand-archive/'.length), size: o.size, uploadedAt: o.uploadedAt }));
      return Response.json({ assets, count: assets.length }, { headers: { 'cache-control': 'private, no-store' } });
    }
    const bucket = getFileBucket();
    const assets: Array<{ name: string; size: number; uploadedAt: string }> = [];
    let cursor: string | undefined;
    do {
      const page = await bucket.list({ prefix: 'brand-archive/', cursor, limit: 1000 });
      for (const object of page.objects) {
        const name = object.key.slice('brand-archive/'.length);
        if (isPrivateAssetName(name)) {
          assets.push({ name, size: object.size, uploadedAt: object.uploaded.toISOString() });
        }
      }
      cursor = page.truncated ? page.cursor : undefined;
    } while (cursor);
    return Response.json({ assets, count: assets.length }, { headers: { 'cache-control': 'private, no-store' } });
  } catch (error) {
    console.error('Private asset inventory failed', error);
    return Response.json({ error: 'The private asset inventory is unavailable.' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;
  if (!hasStaffCapability(auth.role, 'staff.manage')) {
    return Response.json({ error: 'Owner authorization required.' }, { status: 403 });
  }
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: 'Origin is not permitted.' }, { status: 403 });
  }
  const name = request.headers.get('x-djys-asset-name')?.trim() ?? '';
  if (!isPrivateAssetName(name)) {
    return Response.json({ error: 'Private asset name is not permitted.' }, { status: 400 });
  }
  const expectedType = privateAssetContentType(name);
  if (request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() !== expectedType) {
    return Response.json({ error: 'Private asset media type does not match its inventory record.' }, { status: 415 });
  }
  const declaredSize = Number(request.headers.get('content-length') ?? '0');
  if (!Number.isFinite(declaredSize) || declaredSize <= 0 || declaredSize > MAX_ASSET_BYTES) {
    return Response.json({ error: 'Private assets must be between 1 byte and 15 MB.' }, { status: declaredSize > MAX_ASSET_BYTES ? 413 : 400 });
  }
  if (!request.body) return Response.json({ error: 'Private asset body is required.' }, { status: 400 });

  try {
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_ASSET_BYTES) {
        await reader.cancel();
        return Response.json({ error: 'Private assets must be 15 MB or smaller.' }, { status: 413 });
      }
      chunks.push(value);
    }
    if (!size || size !== declaredSize) return Response.json({ error: 'Private asset size does not match its declared length.' }, { status: 400 });
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    if (process.env.DATABASE_URL) {
      const objectKey = privateAssetObjectKey(name);
      await neonStorageWriter.put(objectKey, bytes, expectedType);
      try {
        await getNeonDb().insert(auditEvents).values({
          actorEmail: auth.email, action: 'asset.private_uploaded',
          entityType: 'asset', entityId: name,
          dataJson: JSON.stringify({ size, type: expectedType, rightsStatus: 'internal_review' }),
        });
      } catch (error) {
        await neonStorageWriter.delete(objectKey).catch((cleanup) => console.error('Private asset cleanup failed', cleanup));
        throw error;
      }
      return Response.json({ ok: true, asset: { name, size, status: 'internal_review' } }, { status: 201, headers: { 'cache-control': 'no-store' } });
    }
    await getFileBucket().put(privateAssetObjectKey(name), bytes.buffer, {
      httpMetadata: {
        contentType: expectedType,
        contentDisposition: `inline; filename="${name}"`,
        cacheControl: 'private, no-store',
      },
      customMetadata: {
        uploadedBy: auth.email,
        source: 'DJ YS supplied brand archive',
        rightsStatus: 'internal_review',
      },
    });
    try {
      await recordAudit({ actorEmail: auth.email, action: 'asset.private_uploaded', entityType: 'asset', entityId: name, data: { size, type: expectedType } });
    } catch (auditError) {
      console.error('Private asset audit failed', auditError);
    }
    return Response.json({ ok: true, asset: { name, size, status: 'internal_review' } }, { status: 201, headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    console.error('Private asset upload failed', error);
    return Response.json({ error: 'The private asset could not be stored right now.' }, { status: 500 });
  }
}

