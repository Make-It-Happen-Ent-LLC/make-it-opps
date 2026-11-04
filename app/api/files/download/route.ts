import { and, eq, inArray } from 'drizzle-orm';
import { getChatGPTUser } from '@/app/chatgpt-auth';
import { getDb, getFileBucket } from '@/db';
import { bookings, documents, portalMemberships } from '@/db/schema';
import { getAdminUser } from '@/lib/admin-auth';
import { hasStaffCapability, canReadPortalDocument, isFinancialDocumentType } from '@/lib/authorization';

export async function GET(request: Request) {
  const id = Number(new URL(request.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) return new Response('Invalid document.', { status: 400 });
  const user = await getChatGPTUser();
  if (!user) return new Response('Sign in required.', { status: 401 });
  try {
    const db = getDb();
    const [document] = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
    if (!document) return new Response('Document not found.', { status: 404 });
    const staff = await getAdminUser();
    let allowed = Boolean(staff && hasStaffCapability(staff.role, 'portal.manage') && (!isFinancialDocumentType(document.documentType) || hasStaffCapability(staff.role, 'snapshot.finance')));
    if (!allowed && document.bookingId) {
      const [booking] = await db.select().from(bookings).where(eq(bookings.id, document.bookingId)).limit(1);
      if (booking?.clientGroupId) {
        const [membership] = await db.select().from(portalMemberships).where(and(eq(portalMemberships.clientGroupId, booking.clientGroupId), eq(portalMemberships.email, user.email.toLowerCase()), inArray(portalMemberships.status, ['accepted', 'active']))).limit(1);
        allowed = Boolean(membership && canReadPortalDocument(membership.role, document));
      }
    }
    if (!allowed) return new Response('Access denied.', { status: 403 });
    const object = await getFileBucket().get(document.objectKey);
    if (!object) return new Response('File object not found.', { status: 404 });
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('etag', object.httpEtag);
    headers.set('cache-control', 'private, no-store');
    if (!headers.has('content-disposition')) headers.set('content-disposition', `attachment; filename="${document.name.replaceAll('"', '')}"`);
    return new Response(object.body, { headers });
  } catch (error) {
    console.error('Document download failed', error);
    return new Response('The file could not be downloaded right now.', { status: 500 });
  }
}
