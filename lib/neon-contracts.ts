import { eq } from "drizzle-orm";
import { auditEvents, bookings, contracts } from "../db/neon-schema.ts";
import type { getNeonDb } from "../db/neon.ts";

export type NeonContractEvent = {
  externalId: string;
  status: "sent" | "viewed" | "signed" | "declined" | "expired";
  signedDocumentKey?: string | null;
};

/** Process only an already-authenticated provider webhook. */
export async function applyNeonContractEvent(
  db: ReturnType<typeof getNeonDb>,
  event: NeonContractEvent,
): Promise<Response> {
  try {
    return await db.transaction(async (tx) => {
      const [contract] = await tx.select().from(contracts)
        .where(eq(contracts.externalId, event.externalId))
        .for("update").limit(1);
      if (!contract) return Response.json({ error: "Contract not found." }, { status: 404 });

      if (["signed","declined","expired"].includes(contract.status) ||
        contract.status === event.status ||
        (contract.status === "viewed" && event.status === "sent")) {
        return Response.json({ received: true, duplicate: true });
      }

      const at = new Date().toISOString();
      await tx.update(contracts).set({
        status: event.status,
        ...(event.status === "signed" ? {
          signedAt: contract.signedAt ?? at,
          documentKey: event.signedDocumentKey || contract.documentKey,
        } : {}),
        updatedAt: at,
      }).where(eq(contracts.id, contract.id));

      if (contract.bookingId) {
        await tx.update(bookings).set({
          contractStatus: event.status,
          updatedAt: at,
        }).where(eq(bookings.id, contract.bookingId));
      }

      await tx.insert(auditEvents).values({
        actorEmail: "contract-webhook",
        action: `contract.${event.status}`,
        entityType: "contract",
        entityId: String(contract.id),
        dataJson: JSON.stringify({ externalId: event.externalId }),
      });
      return Response.json({ received: true });
    });
  } catch (error) {
    console.error("Neon contract webhook failed", error);
    return Response.json({ error: "Contract event processing failed." }, { status: 500 });
  }
}
