import { eq } from 'drizzle-orm';
import { getChatGPTUser } from '@/app/chatgpt-auth';
import { getAdminUser } from '@/lib/admin-auth';
import { getNeonDb } from '@/db/neon';
import { documents as neonDocuments } from '@/db/neon-schema';
import { canReadNeonDocument } from '@/lib/neon-files';
import { readNeonObject } from '@/lib/neon-storage';

export async function GET(request: Request) {
  const id = Number(new URL(request.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) return new Response('Invalid document.', { status: 400 });
  const user = await getChatGPTUser();
  if (!user) return new Response('Sign in required.', { status: 401 });
  try {

      const db = getNeonDb();
      const [document] = await db.select().from(neonDocuments).where(eq(neonDocuments.id, id)).limit(1);
      if (!document) return new Response('Document not found.', { status: 404 });
      const staff = await getAdminUser();
      const allowed = await canReadNeonDocument(db, document.id, user, staff?.role ?? null);
      if (!allowed) return new Response('Access denied.', { status: 403 });
      let object;
      try { object = await readNeonObject(document.objectKey); }
      catch (error) {
        if (error instanceof Error && /NoSuchKey|NotFound/i.test(error.name)) return new Response('File object not found.', { status: 404 });
        throw error;
      }
      if (!object.Body) return new Response('File object not found.', { status: 404 });
      const headers = new Headers({
        'content-type': object.ContentType ?? 'application/octet-stream',
        'content-disposition': `attachment; filename="${document.name.replace(/["\r\n]/g, '')}"`,
        'cache-control': 'private, no-store',
        'x-content-type-options': 'nosniff',
        'cross-origin-resource-policy': 'same-origin',
      });
      if (object.ContentLength !== undefined) headers.set('content-length', String(object.ContentLength));
      if (object.ETag) headers.set('etag', object.ETag);
      return new Response(object.Body.transformToWebStream(), { headers });
  } catch (error) {
    console.error('Document download failed', error);
    return new Response('The file could not be downloaded right now.', { status: 500 });
  }
}
