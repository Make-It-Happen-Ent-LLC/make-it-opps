import { and, eq, inArray } from "drizzle-orm";
import { auditEvents, guestListEntries, shows } from "../db/neon-schema.ts";
import type { getNeonDb } from "../db/neon.ts";

export type GuestRegistrationInput = {
  showId: number;
  name: string;
  email: string;
  phone?: string | null;
  partySize: number;
};

export class NeonGuestListError extends Error {
  readonly status: 404 | 409;
  constructor(message: string, status: 404 | 409) {
    super(message);
    this.status = status;
  }
}

/**
 * Serialize registrations by locking the event row before checking capacity.
 * Both new registrations and changes to existing party size use the same lock,
 * so simultaneous guests cannot oversubscribe an event.
 */
export async function registerNeonGuest(
  db: ReturnType<typeof getNeonDb>,
  input: GuestRegistrationInput,
): Promise<{ entryId: number }> {
  const email = input.email.trim().toLowerCase();
  return db.transaction(async (tx) => {
    const [show] = await tx.select().from(shows)
      .where(eq(shows.id, input.showId))
      .for("update").limit(1);

    if (!show || show.guestListEnabled !== 1 || show.status !== "scheduled") {
      throw new NeonGuestListError("Guest list is not available for this event.", 404);
    }
    if (new Date(show.startsAt) <= new Date()) {
      throw new NeonGuestListError("This guest list has closed.", 409);
    }

    const registered = await tx.select().from(guestListEntries)
      .where(and(eq(guestListEntries.showId, show.id),
        inArray(guestListEntries.status, ["confirmed", "checked_in"])));
    const prior = registered.find((item) => item.email === email);
    const total = registered.reduce((sum, row) => sum + row.partySize, 0);
    if (show.guestListCapacity !== null &&
      total - (prior?.partySize ?? 0) + input.partySize > show.guestListCapacity) {
      throw new NeonGuestListError("Guest-list capacity has been reached.", 409);
    }

    const at = new Date().toISOString();
    const [entry] = await tx.insert(guestListEntries).values({
      showId: show.id,
      name: input.name,
      email,
      phone: input.phone ?? null,
      partySize: input.partySize,
      status: "confirmed",
    }).onConflictDoUpdate({
      target: [guestListEntries.showId, guestListEntries.email],
      set: {
        name: input.name,
        ...(input.phone ? { phone: input.phone } : {}),
        partySize: input.partySize,
        status: prior?.status === "checked_in" ? "checked_in" : "confirmed",
        updatedAt: at,
      },
    }).returning({ id: guestListEntries.id });

    await tx.insert(auditEvents).values({
      actorEmail: email,
      action: "guest_list.submitted",
      entityType: "guest_list_entry",
      entityId: String(entry.id),
      dataJson: JSON.stringify({ showId: show.id, partySize: input.partySize }),
    });
    return { entryId: entry.id };
  });
}
