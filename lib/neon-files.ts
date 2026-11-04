import { and, eq, inArray } from "drizzle-orm";
import type { getNeonDb } from "../db/neon.ts";
import { auditEvents, bookings, documents, portalMemberships } from "../db/neon-schema.ts";
import { canReadPortalDocument, hasStaffCapability, isFinancialDocumentType } from "./authorization.ts";

type Db = ReturnType<typeof getNeonDb>;
type Viewer = { providerSubject: string; email: string };
export type ObjectWriter = {
  put(key: string, bytes: Uint8Array, contentType: string): Promise<void>;
  delete(key: string): Promise<void>;
};

export type NewNeonDocument = {
  bookingId: number | null;
  documentType: string;
  name: string;
  visibility: string;
  contentType: string;
  bytes: Uint8Array;
  uploadedBy: string;
};

export async function saveNeonDocument(
  db: Db,
  store: ObjectWriter,
  input: NewNeonDocument,
) {
  if (input.bookingId) {
    const [booking] = await db.select({ id: bookings.id }).from(bookings)
      .where(eq(bookings.id, input.bookingId)).limit(1);
    if (!booking) throw new Error("Cannot upload a document for an unknown booking.");
  }

  const safeName = input.name.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 160) || "document";
  const objectKey = `documents/${input.bookingId ?? "staff"}/${crypto.randomUUID()}-${safeName}`;
  await store.put(objectKey, input.bytes, input.contentType);
  try {
    const document = await db.transaction(async (tx) => {
      const [row] = await tx.insert(documents).values({
        bookingId: input.bookingId,
        documentType: input.documentType,
        name: input.name.slice(0, 240),
        objectKey,
        visibility: input.visibility,
        uploadedBy: input.uploadedBy,
      }).returning();

      await tx.insert(auditEvents).values({
        actorEmail: input.uploadedBy,
        action: "document.uploaded",
        entityType: "document",
        entityId: String(row.id),
        dataJson: JSON.stringify({
          bookingId: input.bookingId,
          visibility: input.visibility,
          size: input.bytes.byteLength,
          type: input.contentType,
        }),
      });
      return row;
    });
    return document;
  } catch (error) {
    await store.delete(objectKey).catch((cleanup) => console.error("Neon orphan object cleanup failed", cleanup));
    throw error;
  }
}

export async function canReadNeonDocument(
  db: Db,
  documentId: number,
  viewer: Viewer,
  staffRole: string | null,
): Promise<boolean> {
  const [document] = await db.select().from(documents)
    .where(eq(documents.id, documentId)).limit(1);
  if (!document) return false;

  if (staffRole && hasStaffCapability(staffRole, "portal.manage") &&
    (!isFinancialDocumentType(document.documentType) || hasStaffCapability(staffRole, "snapshot.finance"))) {
    return true;
  }

  if (!document.bookingId) return false;
  const [booking] = await db.select({ clientGroupId: bookings.clientGroupId }).from(bookings)
    .where(eq(bookings.id, document.bookingId)).limit(1);
  if (!booking?.clientGroupId) return false;
  const [membership] = await db.select({ role: portalMemberships.role }).from(portalMemberships)
    .where(and(
      eq(portalMemberships.clientGroupId, booking.clientGroupId),
      eq(portalMemberships.clerkUserId, viewer.providerSubject),
      eq(portalMemberships.email, viewer.email.toLowerCase()),
      inArray(portalMemberships.status, ["accepted", "active"]),
    )).limit(1);
  return Boolean(membership && canReadPortalDocument(membership.role, document));
}
