import { and, desc, eq, sql } from "drizzle-orm";
import type { getNeonDb } from "../db/neon.ts";
import {
  auditEvents, bookings, messages, musicRequests, questionnaireResponses, timelineItems,
} from "../db/neon-schema.ts";
import type { ChatGPTUser } from "../app/chatgpt-auth";
import { canRunPortalCommand, getPortalCapabilities } from "./authorization.ts";
import { getNeonPortalMembership, getNeonPortalSnapshot } from "./neon-portal-data.ts";

type PortalCommand = (
  | { type: "music.add"; bookingId: number; song: string; artist?: string | null; requestType: "must_play"|"play_if_possible"|"do_not_play"|"special_moment"; moment?: string | null; notes?: string | null }
  | { type: "message.send"; bookingId: number; body: string }
  | { type: "questionnaire.save"; bookingId: number; response: Record<string,unknown>; expectedVersion?: number; submit?: boolean }
  | { type: "timeline.status"; bookingId: number; itemId: number; status: "planned"|"confirmed"|"complete" }
) & { submissionKey?: string };

class PortalCommandFailure extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}

export async function runNeonPortalCommand(
  db: ReturnType<typeof getNeonDb>,
  user: ChatGPTUser,
  command: PortalCommand,
): Promise<Response> {
  const [booking] = await db.select({ id: bookings.id, clientGroupId: bookings.clientGroupId })
    .from(bookings).where(eq(bookings.id, command.bookingId)).limit(1);
  if (!booking?.clientGroupId) return Response.json({ error: "Booking not found." }, { status: 404 });
  const membership = await getNeonPortalMembership(db, user, booking.clientGroupId);
  if (!membership) return Response.json({ error: "Booking not found." }, { status: 404 });
  if (!canRunPortalCommand(membership.role, command.type)) {
    return Response.json({ error: "Your portal role cannot perform that action." }, { status: 403 });
  }

  const capabilities = getPortalCapabilities(membership.role);
  const actor = user.email.toLowerCase();

  const replay = async () => {
    if (!command.submissionKey) return null;
    const [existing] = await db.select({ dataJson: auditEvents.dataJson })
      .from(auditEvents).where(and(
        eq(auditEvents.actorEmail, actor),
        eq(auditEvents.action, command.type),
        sql`${auditEvents.dataJson}::jsonb ->> 'submissionKey' = ${command.submissionKey}`,
      )).limit(1);
    if (!existing) return null;
    return existing.dataJson === JSON.stringify(command) ? "duplicate" : "conflict";
  };
  const duplicate = await replay();
  if (duplicate === "conflict") return Response.json({ error: "Retry key does not match this update." }, { status: 409 });
  if (duplicate === "duplicate") return Response.json({
    ok: true, duplicate: true, capabilities, snapshot: await getNeonPortalSnapshot(db, user, membership.clientGroupId),
  });

  try {
    await db.transaction(async (tx) => {
      // Every command audit shares the same Postgres transaction as its mutation.
      const at = new Date().toISOString();
      if (command.type === "music.add") {
        await tx.insert(musicRequests).values({
          bookingId: command.bookingId,
          song: command.song,
          artist: command.artist ?? null,
          requestType: command.requestType,
          moment: command.moment ?? null,
          notes: command.notes ?? null,
          requestedBy: actor,
        });
      } else if (command.type === "message.send") {
        await tx.insert(messages).values({
          bookingId: command.bookingId, senderEmail: actor, recipientScope: "all", body: command.body,
        });
      } else if (command.type === "questionnaire.save") {
        // Row lock serializes version checks across active browser sessions.
        const [locked] = await tx.select({ id: bookings.id }).from(bookings)
          .where(eq(bookings.id, command.bookingId)).for("update").limit(1);
        if (!locked) throw new PortalCommandFailure("Booking not found.", 404);
        const [latest] = await tx.select({ version: questionnaireResponses.version })
          .from(questionnaireResponses)
          .where(eq(questionnaireResponses.bookingId, command.bookingId))
          .orderBy(desc(questionnaireResponses.version), desc(questionnaireResponses.id)).limit(1);
        if ((latest?.version ?? 0) !== (command.expectedVersion ?? 0)) {
          throw new PortalCommandFailure("This questionnaire changed in another session. Reload and try again.", 409);
        }
        await tx.insert(questionnaireResponses).values({
          bookingId: command.bookingId,
          version: (latest?.version ?? 0) + 1,
          responseJson: JSON.stringify(command.response),
          status: command.submit ? "submitted" : "draft",
          submittedAt: command.submit ? at : null,
          updatedAt: at,
        });
      } else {
        const [updated] = await tx.update(timelineItems)
          .set({ status: command.status, updatedAt: at })
          .where(and(eq(timelineItems.id, command.itemId), eq(timelineItems.bookingId, command.bookingId)))
          .returning({ id: timelineItems.id });
        if (!updated) throw new PortalCommandFailure("Timeline item not found.", 404);
      }
      await tx.insert(auditEvents).values({
        actorEmail: actor,
        action: command.type,
        entityType: "booking",
        entityId: String(command.bookingId),
        dataJson: JSON.stringify(command),
      });
    });
  } catch (error) {
    if (error instanceof PortalCommandFailure) return Response.json({ error: error.message }, { status: error.status });
    // The audit retry index catches simultaneous requests with the same key.
    if (command.submissionKey) {
      const recovery = await replay();
      if (recovery === "duplicate") {
        return Response.json({ ok: true, duplicate: true, capabilities, snapshot: await getNeonPortalSnapshot(db, user, membership.clientGroupId) });
      }
      if (recovery === "conflict") return Response.json({ error: "Retry key does not match this update." }, { status: 409 });
    }
    console.error("Neon portal command failed", error);
    return Response.json({ error: "The planning update could not be saved. Please try again." }, { status: 500 });
  }

  try {
    return Response.json({ ok: true, capabilities, snapshot: await getNeonPortalSnapshot(db, user, membership.clientGroupId) });
  } catch (error) {
    console.error("Portal update saved but refresh failed", error);
    return Response.json({ ok: true, capabilities, refreshRequired: true, message: "Update saved. Refresh the portal." });
  }
}
