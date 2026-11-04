import { sql } from 'drizzle-orm';
import { getFileBucket, getDb } from '@/db';
import { auditEvents, documents } from '@/db/schema';
import { requireAdminApi } from '@/lib/admin-auth';
import { hasStaffCapability } from '@/lib/authorization';
import { getNeonDb } from '@/db/neon';
import { saveNeonDocument } from '@/lib/neon-files';
import { neonStorageWriter } from '@/lib/neon-storage';

const MAX_FILE_BYTES = 15 * 1024 * 1024;
const allowedVisibilities = new Set(['staff', 'client', 'planner', 'all']);
const allowedMimeTypes = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'audio/mpeg',
  'audio/mp4',
  'audio/wav',
  'text/plain',
]);

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;
  if (!hasStaffCapability(auth.role, 'portal.manage')) {
    return Response.json({ error: 'Client document access denied.' }, { status: 403 });
  }
  try {
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File)) return Response.json({ error: 'Select a file.' }, { status: 400 });
    if (file.size > MAX_FILE_BYTES) return Response.json({ error: 'Files must be 15 MB or smaller.' }, { status: 413 });
    if (!allowedMimeTypes.has(file.type)) return Response.json({ error: 'Use a PDF, image, audio file, or plain-text document.' }, { status: 415 });
    const bookingIdRaw = String(form.get('bookingId') ?? '');
    const bookingId = bookingIdRaw ? Number(bookingIdRaw) : null;
    if (bookingId !== null && (!Number.isInteger(bookingId) || bookingId <= 0)) return Response.json({ error: 'Invalid booking.' }, { status: 400 });
    const visibility = String(form.get('visibility') ?? 'staff');
    if (!allowedVisibilities.has(visibility)) return Response.json({ error: 'Invalid visibility.' }, { status: 400 });
    const documentType = String(form.get('documentType') ?? 'general').slice(0, 80);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '-').slice(0, 160) || 'document';
    if (process.env.DATABASE_URL) {
      const document = await saveNeonDocument(getNeonDb(), neonStorageWriter, {
        bookingId, documentType, name: file.name, visibility, contentType: file.type,
        bytes: new Uint8Array(await file.arrayBuffer()), uploadedBy: auth.email,
      });
      return Response.json({ ok: true, document: { id: document.id, name: document.name, visibility: document.visibility } }, { status: 201, headers: { 'cache-control': 'no-store' } });
    }
    const key = `documents/${bookingId ?? 'staff'}/${Date.now()}-${crypto.randomUUID()}-${safeName}`;
    const bucket = getFileBucket();
    await bucket.put(key, file.stream(), { httpMetadata: { contentType: file.type || 'application/octet-stream', contentDisposition: `attachment; filename="${safeName}"` }, customMetadata: { uploadedBy: auth.email, visibility, bookingId: bookingId ? String(bookingId) : '' } });
    let document;
    try {
      const db = getDb();
      const [rows] = await db.batch([
        db.insert(documents).values({ bookingId, documentType, name: file.name.slice(0, 240), objectKey: key, visibility, uploadedBy: auth.email }).returning(),
        db.insert(auditEvents).values({ actorEmail: auth.email, action: 'document.uploaded', entityType: 'document', entityId: sql`CAST(last_insert_rowid() AS TEXT)`, dataJson: JSON.stringify({ bookingId, visibility, size: file.size, type: file.type }) }),
      ]);
      [document] = rows;
    } catch (persistenceError) {
      await bucket.delete(key).catch((cleanupError) => console.error('Orphan upload cleanup failed', cleanupError));
      throw persistenceError;
    }
    return Response.json({ ok: true, document: { id: document.id, name: document.name, visibility: document.visibility } }, { status: 201 });
  } catch (error) {
    console.error('Document upload failed', error);
    return Response.json({ error: 'The file could not be uploaded right now.' }, { status: 500 });
  }
}
