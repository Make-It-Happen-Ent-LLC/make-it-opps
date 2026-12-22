import { and, desc, eq, sql } from "drizzle-orm";
import type { getNeonDb } from "../db/neon.ts";
import {
  auditEvents, bookings, clientGroups, contracts, credentials, events,
  guestListEntries, integrations, leadNotes, leads, packages, paymentSchedules,
  portalMemberships, proposalItems, proposals, shows, staffMembers, tasks,
} from "../db/neon-schema.ts";
import type { AdminCommand } from "../app/api/admin/command/route";
import { canRunAdminCommand, projectAdminCommandResult, projectAdminSnapshot } from "./authorization.ts";
import { getNeonAdminSnapshot } from "./neon-admin-data.ts";
import { reconcileBookingPaymentState, leadStageForProposalStatus } from "./workflow-integrity.ts";
import { runNeonAutomationChecks, retryNeonAutomation } from "./neon-automations.ts";
import { sendPortalInvite } from "./email.ts";
import { syncCalendarEvent } from "./integrations/calendar-sync.ts";

type Actor = { email: string; role: string; providerSubject?: string };
type Db = ReturnType<typeof getNeonDb>;
const now = () => new Date().toISOString();

class AdminCommandFailure extends Error {
  status: number;
  constructor(message: string, status = 400) { super(message); this.status = status; }
}

export async function runNeonAdminCommand(
  db: Db,
  actor: Actor,
  command: AdminCommand,
  requestOrigin: string,
): Promise<Response> {
  if (!canRunAdminCommand(actor.role, command.type)) {
    return Response.json({ error: "This staff role cannot perform that command." }, { status: 403 });
  }
  const actorEmail = actor.email.toLowerCase();
  const serialized = JSON.stringify(command);

  async function replay(): Promise<"duplicate"|"conflict"|null> {
    if (!command.submissionKey) return null;
    const [record] = await db.select({ dataJson: auditEvents.dataJson })
      .from(auditEvents).where(and(
        eq(auditEvents.actorEmail, actorEmail),
        eq(auditEvents.action, command.type),
        sql`${auditEvents.dataJson}::jsonb ->> 'submissionKey' = ${command.submissionKey}`,
      )).limit(1);
    return record ? record.dataJson === serialized ? "duplicate" : "conflict" : null;
  }
  async function snapshotResult(result: unknown, duplicate = false) {
    const visibleResult = projectAdminCommandResult(result, command.type, actor.role);
    try {
      const snapshot = projectAdminSnapshot(await getNeonAdminSnapshot(db), actor.role);
      return Response.json({ ok: true, ...(duplicate ? { duplicate: true } : {}), result: visibleResult, snapshot });
    } catch (error) {
      console.error("Saved Neon admin command could not refresh snapshot", error);
      return Response.json({ ok: true, ...(duplicate ? { duplicate: true } : {}), result: visibleResult, refreshRequired: true });
    }
  }

  const old = await replay();
  if (old === "conflict") return Response.json({ error: "Retry key does not match this command." }, { status: 409 });
  if (old === "duplicate") return snapshotResult({ id: null }, true);

  // Each operational check commits on its own. Do not reserve the command
  // transaction's pooled connection for the whole batch: the pool holds three
  // connections, and concurrent runs would otherwise wait on each other.
  // Checks are idempotent, so a retry after a partial failure can finish the
  // remaining candidates. The submission key is recorded only after the batch.
  if (command.type === "automation.run") {
    try {
      const result = await runNeonAutomationChecks(db, now());
      await db.insert(auditEvents).values({
        actorEmail, action: command.type, entityType: "automation",
        entityId: null, dataJson: serialized,
      });
      return snapshotResult(result);
    } catch (error) {
      if (command.submissionKey) {
        const after = await replay();
        if (after === "duplicate") return snapshotResult({ id: null }, true);
        if (after === "conflict") return Response.json({ error: "Retry key does not match this command." }, { status: 409 });
      }
      console.error("Neon automation command failed", error);
      return Response.json({ error: "The command could not be saved. Please try again." }, { status: 500 });
    }
  }

  let result: unknown = null;
  let postCommit: { type: "invite"; email: string; role: string; name: string } |
    { type: "calendar"; action: "create" | "update"; event: {
      id: number; title: string; kind: string; startAt: string; endAt: string; timezone: string;
      location: string | null; status: string; notes: string | null;
    } } | null = null;

  try {
    await db.transaction(async (tx) => {
      let entityId: string | number | null = null;
      const at = now();
      switch (command.type) {
        case "lead.stage": {
          const [row] = await tx.update(leads).set({
            stage: command.stage, nextActionAt: command.nextActionAt ?? null, updatedAt: at,
          }).where(eq(leads.id, command.leadId)).returning({ id: leads.id });
          if (!row) throw new AdminCommandFailure("Lead not found.", 404);
          entityId = row.id;
          result = { leadId: row.id, stage: command.stage };
          break;
        }
        case "lead.note": {
          const [exists] = await tx.select({ id: leads.id }).from(leads).where(eq(leads.id, command.leadId)).limit(1);
          if (!exists) throw new AdminCommandFailure("Lead not found.", 404);
          const [row] = await tx.insert(leadNotes).values({
            leadId: command.leadId, authorEmail: actorEmail, body: command.body,
          }).returning();
          entityId = row.id;
          result = row;
          break;
        }
        case "lead.assign": {
          const [row] = await tx.update(leads).set({
            ownerEmail: command.ownerEmail?.toLowerCase() ?? null,
            ...(command.priority ? { priority: command.priority } : {}),
            updatedAt: at,
          }).where(eq(leads.id, command.leadId)).returning({ id: leads.id });
          if (!row) throw new AdminCommandFailure("Lead not found.", 404);
          entityId = row.id;
          result = { leadId: row.id };
          break;
        }
        case "task.create": {
          const [row] = await tx.insert(tasks).values({
            title: command.title, description: command.description ?? null,
            priority: command.priority, dueAt: command.dueAt ?? null,
            assigneeEmail: command.assigneeEmail?.toLowerCase() ?? null,
            leadId: command.leadId ?? null, bookingId: command.bookingId ?? null,
          }).returning();
          entityId = row.id;
          result = row;
          break;
        }
        case "task.toggle": {
          const [row] = await tx.update(tasks).set({
            status: command.complete ? "complete" : "open", updatedAt: at,
          }).where(eq(tasks.id, command.taskId)).returning({ id: tasks.id });
          if (!row) throw new AdminCommandFailure("Task not found.", 404);
          entityId = row.id;
          result = { taskId: row.id, complete: command.complete };
          break;
        }
        case "event.create": {
          if (new Date(command.endAt) <= new Date(command.startAt)) {
            throw new AdminCommandFailure("Event end must be after its start.");
          }
          const [row] = await tx.insert(events).values({
            title: command.title, kind: command.kind, startAt: command.startAt, endAt: command.endAt,
            timezone: command.timezone, location: command.location ?? null,
            status: command.status, leadId: command.leadId ?? null,
            bookingId: command.bookingId ?? null, notes: command.notes ?? null,
          }).returning();
          entityId = row.id;
          result = { event: row, calendar: { status: "disabled" } };
          postCommit = { type: "calendar", action: "create", event: row };
          break;
        }
        case "event.update": {
          const [existing] = await tx.select().from(events).where(eq(events.id, command.eventId)).limit(1);
          if (!existing) throw new AdminCommandFailure("Event not found.", 404);
          if (new Date(command.endAt ?? existing.endAt) <= new Date(command.startAt ?? existing.startAt)) {
            throw new AdminCommandFailure("Event end must be after its start.");
          }
          const [row] = await tx.update(events).set({
            ...(command.title !== undefined ? { title: command.title } : {}),
            ...(command.startAt !== undefined ? { startAt: command.startAt } : {}),
            ...(command.endAt !== undefined ? { endAt: command.endAt } : {}),
            ...(command.location !== undefined ? { location: command.location } : {}),
            ...(command.status !== undefined ? { status: command.status } : {}),
            ...(command.notes !== undefined ? { notes: command.notes } : {}),
            updatedAt: at,
          }).where(eq(events.id, command.eventId)).returning();
          entityId = row.id;
          result = { event: row, calendar: { status: "disabled" } };
          postCommit = { type: "calendar", action: "update", event: row };
          break;
        }
        case "package.update": {
          const [row] = await tx.update(packages).set({
            name: command.name, audience: command.audience, description: command.description,
            baseAmountCents: command.baseAmountCents, updatedAt: at,
          }).where(eq(packages.id, command.packageId)).returning();
          if (!row) throw new AdminCommandFailure("Package not found.", 404);
          entityId = row.id; result = row;
          break;
        }
        case "package.archive": {
          const [row] = await tx.update(packages).set({ active: 0, updatedAt: at }).where(eq(packages.id, command.packageId)).returning();
          if (!row) throw new AdminCommandFailure("Package not found.", 404);
          entityId = row.id; result = { packageId: row.id, active: 0 };
          break;
        }
        case "package.create": {
          const [row] = await tx.insert(packages).values({
            name: command.name, audience: command.audience, description: command.description,
            baseAmountCents: command.baseAmountCents,
          }).returning();
          entityId = row.id;
          result = row;
          break;
        }
        case "proposal.create": {
          // Lock the lead so a concurrent editor cannot create two identical drafts.
          const [lead] = await tx.select().from(leads).where(eq(leads.id, command.leadId)).for("update").limit(1);
          if (!lead) throw new AdminCommandFailure("Lead not found.", 404);
          const [pkg] = await tx.select().from(packages).where(eq(packages.id, command.packageId)).limit(1);
          if (!pkg || !pkg.active || pkg.baseAmountCents <= 0) {
            throw new AdminCommandFailure("Choose an active, priced package before drafting a proposal.");
          }
          const [row] = await tx.insert(proposals).values({
            leadId: lead.id, packageId: pkg.id, totalAmountCents: pkg.baseAmountCents,
            expiresAt: command.expiresAt ?? null, publicToken: crypto.randomUUID().replaceAll("-", ""),
          }).returning();
          await tx.insert(proposalItems).values({
            proposalId: row.id, label: pkg.name, description: pkg.description,
            quantity: 1, unitAmountCents: pkg.baseAmountCents, sortOrder: 0,
          });
          await tx.update(leads).set({ stage: "proposal_drafting", updatedAt: at }).where(eq(leads.id, lead.id));
          entityId = row.id;
          result = row;
          break;
        }
        case "proposal.status": {
          const [existing] = await tx.select().from(proposals).where(eq(proposals.id, command.proposalId)).for("update").limit(1);
          if (!existing) throw new AdminCommandFailure("Proposal not found.", 404);
          if (command.status === "sent" && existing.status !== "draft") {
            throw new AdminCommandFailure("Only a draft proposal can be marked sent.");
          }
          if (command.status === "expired" && !["draft", "sent", "viewed"].includes(existing.status)) {
            throw new AdminCommandFailure("This proposal can no longer be expired.");
          }
          await tx.update(proposals).set({
            status: command.status, updatedAt: at,
            ...(command.status === "sent" ? { sentAt: at } : {}),
          }).where(eq(proposals.id, existing.id));
          if (existing.leadId) await tx.update(leads).set({
            stage: leadStageForProposalStatus(command.status), updatedAt: at,
          }).where(eq(leads.id, existing.leadId));
          entityId = existing.id;
          result = { proposalId: existing.id, status: command.status };
          break;
        }
        case "booking.create": {
          const [lead] = await tx.select().from(leads).where(eq(leads.id, command.leadId)).for("update").limit(1);
          if (!lead) throw new AdminCommandFailure("Lead not found.", 404);
          const [prior] = await tx.select({ id: bookings.id }).from(bookings).where(eq(bookings.leadId, lead.id)).limit(1);
          if (prior) throw new AdminCommandFailure("This lead already has a booking.", 409);
          const [accepted] = await tx.select().from(proposals).where(and(
            eq(proposals.leadId, lead.id), eq(proposals.status, "accepted"),
          )).orderBy(desc(proposals.acceptedAt), desc(proposals.id)).limit(1);
          if (!accepted || accepted.totalAmountCents <= 0) {
            throw new AdminCommandFailure("An accepted, priced proposal is required before booking.");
          }
          if (command.depositAmountCents > accepted.totalAmountCents) {
            throw new AdminCommandFailure("Deposit cannot exceed the accepted proposal total.");
          }
          const [row] = await tx.insert(bookings).values({
            leadId: lead.id, clientGroupId: lead.clientGroupId, packageId: accepted.packageId,
            eventDate: command.eventDate, venue: command.venue ?? lead.venue,
            totalAmountCents: accepted.totalAmountCents, depositAmountCents: command.depositAmountCents,
            balanceDueCents: accepted.totalAmountCents,
            paymentStatus: command.depositAmountCents > 0 ? "deposit_pending" : "not_started",
            status: "planning", contractStatus: "not_sent",
          }).returning();
          await tx.update(leads).set({ stage: "contract_pending", updatedAt: at }).where(eq(leads.id, lead.id));
          await tx.update(proposals).set({ bookingId: row.id, updatedAt: at }).where(eq(proposals.id, accepted.id));
          entityId = row.id;
          result = row;
          break;
        }
        case "booking.status": {
          const [row] = await tx.update(bookings).set({ status: command.status, updatedAt: at })
            .where(eq(bookings.id, command.bookingId)).returning({ id: bookings.id });
          if (!row) throw new AdminCommandFailure("Booking not found.", 404);
          entityId = row.id;
          result = { bookingId: row.id, status: command.status };
          break;
        }
        case "payment.upsert": {
          // Match webhook lock order (payment then booking); new schedules serialize on booking.
          const [prior] = command.paymentId ? await tx.select().from(paymentSchedules)
            .where(eq(paymentSchedules.id, command.paymentId)).for("update").limit(1) : [];
          if (command.paymentId && (!prior || prior.bookingId !== command.bookingId)) throw new AdminCommandFailure("Payment milestone not found for booking.",404);
          if (prior && !["pending","overdue"].includes(prior.status)) throw new AdminCommandFailure("Only unpaid milestones can be edited.",409);
          if (prior?.stripeSessionId && (command.amountCents !== prior.amountCents || (command.stripeSessionId && command.stripeSessionId !== prior.stripeSessionId))) {
            throw new AdminCommandFailure("A linked checkout's amount and provider reference cannot be changed.",409);
          }
          const [booking] = await tx.select().from(bookings).where(eq(bookings.id,command.bookingId)).for("update").limit(1);
          if (!booking) throw new AdminCommandFailure("Booking not found.",404);
          if (booking.status === "canceled") throw new AdminCommandFailure("Canceled bookings cannot accept new payment milestones.",409);
          const schedule = await tx.select().from(paymentSchedules).where(eq(paymentSchedules.bookingId,booking.id));
          const scheduled = schedule.filter(row=>row.id!==prior?.id && row.status!=="refunded").reduce((sum,row)=>sum+row.amountCents,0);
          if (scheduled + command.amountCents > booking.totalAmountCents) throw new AdminCommandFailure("Milestones cannot exceed the accepted booking total.",409);
          const stripeSessionId = prior?.stripeSessionId ?? command.stripeSessionId ?? null;
          if (stripeSessionId) {
            const [linked] = await tx.select({id:paymentSchedules.id}).from(paymentSchedules).where(eq(paymentSchedules.stripeSessionId,stripeSessionId)).limit(1);
            if (linked && linked.id !== prior?.id) throw new AdminCommandFailure("Checkout is already linked to another payment.",409);
          }
          const fields = {label:command.label,amountCents:command.amountCents,dueAt:command.dueAt,stripeSessionId,updatedAt:at};
          const [payment] = prior ? await tx.update(paymentSchedules).set(fields).where(eq(paymentSchedules.id,prior.id)).returning()
            : await tx.insert(paymentSchedules).values({...fields,bookingId:booking.id,status:"pending"}).returning();
          const projected = [...schedule.filter(row=>row.id!==payment.id),payment];
          await tx.update(bookings).set({...reconcileBookingPaymentState({totalAmountCents:booking.totalAmountCents,depositAmountCents:booking.depositAmountCents,schedule:projected}),updatedAt:at}).where(eq(bookings.id,booking.id));
          entityId=payment.id; result={paymentId:payment.id,bookingId:booking.id}; break;
        }
        case "contract.upsert": {
          // Never overwrite an externally linked agreement or its legally significant status.
          const [prior] = command.contractId ? await tx.select().from(contracts).where(eq(contracts.id,command.contractId)).for("update").limit(1) : [];
          if (command.contractId && (!prior || prior.bookingId!==command.bookingId)) throw new AdminCommandFailure("Contract not found for booking.",404);
          if (prior && prior.status!=="not_sent") throw new AdminCommandFailure("Sent or settled agreements must be managed with the signing provider.",409);
          if (prior?.externalId && prior.externalId!==command.externalId) throw new AdminCommandFailure("An attached provider envelope cannot be replaced.",409);
          const [booking] = await tx.select().from(bookings).where(eq(bookings.id,command.bookingId)).for("update").limit(1);
          if (!booking) throw new AdminCommandFailure("Booking not found.",404);
          if (booking.status==="canceled") throw new AdminCommandFailure("Canceled bookings cannot accept agreements.",409);
          const [existing] = await tx.select({id:contracts.id}).from(contracts).where(eq(contracts.bookingId,booking.id)).limit(1);
          if (existing && existing.id!==prior?.id) throw new AdminCommandFailure("This booking already has an agreement. Edit its existing record.",409);
          const [linked] = await tx.select({id:contracts.id}).from(contracts).where(eq(contracts.externalId,command.externalId)).limit(1);
          if (linked && linked.id!==prior?.id) throw new AdminCommandFailure("Provider envelope is already linked.",409);
          const fields={provider:command.provider,externalId:command.externalId,signerName:command.signerName,signerEmail:command.signerEmail.toLowerCase(),updatedAt:at};
          const [contract] = prior ? await tx.update(contracts).set(fields).where(eq(contracts.id,prior.id)).returning()
            : await tx.insert(contracts).values({...fields,bookingId:booking.id,status:"not_sent"}).returning();
          entityId=contract.id; result={contractId:contract.id,bookingId:booking.id}; break;
        }
        case "payment.status": {
          const [payment] = await tx.select().from(paymentSchedules)
            .where(eq(paymentSchedules.id, command.paymentId)).for("update").limit(1);
          if (!payment) throw new AdminCommandFailure("Payment schedule item not found.", 404);
          if (["paid", "refunded", "waived"].includes(payment.status)) {
            throw new AdminCommandFailure("Settled payments require verified provider reconciliation.");
          }
          const [booking] = await tx.select().from(bookings).where(eq(bookings.id, payment.bookingId)).for("update").limit(1);
          if (!booking) throw new AdminCommandFailure("Booking not found for this payment.", 404);
          const schedule = await tx.select().from(paymentSchedules).where(eq(paymentSchedules.bookingId, booking.id));
          const projected = schedule.map((row) => row.id === payment.id ? { ...row, status: command.status } : row);
          const { paymentStatus, balanceDueCents } = reconcileBookingPaymentState({
            totalAmountCents: booking.totalAmountCents,
            depositAmountCents: booking.depositAmountCents,
            schedule: projected,
          });
          await tx.update(paymentSchedules).set({ status: command.status, paidAt: null, updatedAt: at }).where(eq(paymentSchedules.id, payment.id));
          await tx.update(bookings).set({ paymentStatus, balanceDueCents, updatedAt: at }).where(eq(bookings.id, booking.id));
          entityId = payment.id;
          result = { paymentId: payment.id, status: command.status, bookingId: booking.id, paymentStatus, balanceDueCents };
          break;
        }
        case "portal.invite": {
          const [group] = await tx.select().from(clientGroups).where(eq(clientGroups.id, command.clientGroupId)).limit(1);
          if (!group) throw new AdminCommandFailure("Client group not found.", 404);
          const email = command.email.toLowerCase();
          const [row] = await tx.insert(portalMemberships).values({
            clientGroupId: group.id, email, role: command.role,
          }).onConflictDoUpdate({
            target: [portalMemberships.clientGroupId, portalMemberships.email],
            set: { role: command.role, status: "invited", clerkUserId: null, invitedAt: at, acceptedAt: null, updatedAt: at },
          }).returning();
          entityId = row.id;
          result = { member: row, delivery: { status: "disabled" } };
          postCommit = { type: "invite", email, role: command.role, name: group.name };
          break;
        }
        case "portal.revoke": {
          const email = command.email.toLowerCase();
          const [row] = await tx.update(portalMemberships).set({
            status: "revoked", clerkUserId: null, updatedAt: at,
          }).where(and(eq(portalMemberships.clientGroupId, command.clientGroupId), eq(portalMemberships.email, email)))
            .returning({ id: portalMemberships.id });
          if (!row) throw new AdminCommandFailure("Portal membership not found.", 404);
          entityId = row.id;
          result = { membershipId: row.id, clientGroupId: command.clientGroupId, email, status: "revoked" };
          break;
        }
        case "show.update": {
          if (command.endsAt && new Date(command.endsAt) <= new Date(command.startsAt)) {
            throw new AdminCommandFailure("Show end must be after its start.");
          }
          const [row] = await tx.update(shows).set({
            title: command.title, venue: command.venue, startsAt: command.startsAt,
            endsAt: command.endsAt ?? null, ticketUrl: command.ticketUrl ?? null,
            guestListEnabled: command.guestListEnabled ? 1 : 0,
            guestListCapacity: command.guestListCapacity ?? null, updatedAt: at,
          }).where(eq(shows.id, command.showId)).returning();
          if (!row) throw new AdminCommandFailure("Show not found.", 404);
          entityId = row.id; result = row;
          break;
        }
        case "show.archive": {
          const [row] = await tx.update(shows).set({ status: "archived", updatedAt: at }).where(eq(shows.id, command.showId)).returning({ id: shows.id });
          if (!row) throw new AdminCommandFailure("Show not found.", 404);
          entityId = row.id; result = { showId: row.id, status: "archived" };
          break;
        }
        case "show.create": {
          if (command.endsAt && new Date(command.endsAt) <= new Date(command.startsAt)) {
            throw new AdminCommandFailure("Show end must be after its start.");
          }
          const [row] = await tx.insert(shows).values({
            title: command.title, venue: command.venue, startsAt: command.startsAt,
            endsAt: command.endsAt ?? null, ticketUrl: command.ticketUrl ?? null,
            guestListEnabled: command.guestListEnabled ? 1 : 0,
            guestListCapacity: command.guestListCapacity ?? null,
          }).returning();
          entityId = row.id; result = row;
          break;
        }
        case "guest.checkin": {
          const [row] = await tx.update(guestListEntries).set({
            checkedInAt: command.checkedIn ? at : null,
            status: command.checkedIn ? "checked_in" : "confirmed", updatedAt: at,
          }).where(eq(guestListEntries.id, command.entryId)).returning({ id: guestListEntries.id });
          if (!row) throw new AdminCommandFailure("Guest list entry not found.", 404);
          entityId = row.id; result = { entryId: row.id, checkedIn: command.checkedIn };
          break;
        }
        case "credential.status": {
          const [current] = await tx.select().from(credentials).where(eq(credentials.id, command.credentialId)).for("update").limit(1);
          if (!current) throw new AdminCommandFailure("Credential not found.", 404);
          const evidence = command.evidenceStatus ?? current.evidenceStatus;
          const rights = command.rightsStatus ?? current.rightsStatus;
          const publicStatus = command.publicStatus ?? current.publicStatus;
          if (publicStatus === "published" && (evidence !== "verified" || rights !== "approved")) {
            throw new AdminCommandFailure("Credentials require verified evidence and approved rights before publishing.");
          }
          await tx.update(credentials).set({
            evidenceStatus: evidence, rightsStatus: rights, publicStatus,
            reviewedBy: actorEmail, reviewedAt: at, updatedAt: at,
          }).where(eq(credentials.id, current.id));
          entityId = current.id; result = { credentialId: current.id };
          break;
        }
        case "automation.retry": {
          const retried=await retryNeonAutomation(tx,command.automationId,at);
          if (!retried) throw new AdminCommandFailure("Only supported scheduled or failed operational checks can be retried.",409);
          entityId=command.automationId; result=retried; break;
        }
        case "integration.status": {
          await tx.insert(integrations).values({
            key: command.key, provider: command.provider, status: command.status,
            lastError: command.lastError ?? null,
          }).onConflictDoUpdate({ target: integrations.key, set: {
            provider: command.provider, status: command.status,
            lastError: command.lastError ?? null, updatedAt: at,
          } });
          entityId = command.key; result = { key: command.key, status: command.status };
          break;
        }
        case "staff.upsert": {
          const email = command.email.toLowerCase();
          if (email === actorEmail && command.role !== "owner") {
            throw new AdminCommandFailure("The signed-in owner cannot remove their own owner role.");
          }
          const [current] = await tx.select().from(staffMembers).where(eq(staffMembers.email,email)).for("update").limit(1);
          if (command.clerkUserId && current?.clerkUserId && current.active && current.clerkUserId !== command.clerkUserId) {
            throw new AdminCommandFailure("Deactivate access before changing the bound Neon Auth identity.", 409);
          }
          if (email === actorEmail && command.clerkUserId && actor.providerSubject && command.clerkUserId !== actor.providerSubject) {
            throw new AdminCommandFailure("The signed-in owner cannot rebind their own identity.", 409);
          }
          const [row] = await tx.insert(staffMembers).values({
            email, displayName: command.displayName, role: command.role,
            active: command.clerkUserId ? 1 : 0, clerkUserId: command.clerkUserId ?? null,
          }).onConflictDoUpdate({ target: staffMembers.email, set: {
            displayName: command.displayName, role: command.role,
            ...(command.clerkUserId ? { clerkUserId: command.clerkUserId } : {}), updatedAt: at,
          } }).returning();
          entityId = row.email; result = row;
          break;
        }
        case "staff.status": {
          const email = command.email.toLowerCase();
          if (email === actorEmail && !command.active) {
            throw new AdminCommandFailure("The signed-in owner cannot deactivate their own account.");
          }
          if (command.active) {
            const [member] = await tx.select({ subject: staffMembers.clerkUserId }).from(staffMembers)
              .where(eq(staffMembers.email, email)).limit(1);
            if (!member) throw new AdminCommandFailure("Staff member not found.", 404);
            if (!member.subject) throw new AdminCommandFailure("Bind the staff member’s verified Neon Auth identity before activating access.", 409);
          }
          const [row] = await tx.update(staffMembers).set({
            active: command.active ? 1 : 0, updatedAt: at,
          }).where(eq(staffMembers.email, email)).returning({ email: staffMembers.email });
          if (!row) throw new AdminCommandFailure("Staff member not found.", 404);
          entityId = row.email; result = { email, active: command.active };
          break;
        }
        default: {
          const exhaustive: never = command;
          throw new AdminCommandFailure(`Unsupported Neon admin command: ${JSON.stringify(exhaustive)}`, 501);
        }
      }
      await tx.insert(auditEvents).values({
        actorEmail, action: command.type, entityType: command.type.split(".")[0],
        entityId: entityId === null ? null : String(entityId), dataJson: serialized,
      });
    });
  } catch (error) {
    if (error instanceof AdminCommandFailure) return Response.json({ error: error.message }, { status: error.status });
    if (command.submissionKey) {
      const after = await replay();
      if (after === "duplicate") return snapshotResult({ id: null }, true);
      if (after === "conflict") return Response.json({ error: "Retry key does not match this command." }, { status: 409 });
    }
    console.error("Neon admin command transaction failed", error);
    return Response.json({ error: "The command could not be saved. Please try again." }, { status: 500 });
  }

  // Side effects happen only after a committed, audited transaction. Explicitly
  // surface disabled and failed delivery states instead of claiming integration.
  const afterCommit = postCommit as typeof postCommit | { type: "invite"; email: string; role: string; name: string } | { type: "calendar"; action: "create" | "update"; event: { id: number; title: string; kind: string; startAt: string; endAt: string; timezone: string; location: string | null; status: string; notes: string | null } };
  if (afterCommit?.type === "invite") {
    const delivery = await sendPortalInvite({
      email: afterCommit.email, role: afterCommit.role, clientName: afterCommit.name,
      portalUrl: `${process.env.PUBLIC_SITE_URL || requestOrigin}/portal`,
    });
    result = { ...(result as object), delivery };
  } else if (afterCommit?.type === "calendar") {
    const calendar = await syncCalendarEvent(afterCommit.action, afterCommit.event);
    if (calendar.status === "synced" && calendar.externalId) {
      await db.update(events).set({ externalCalendarId: calendar.externalId })
        .where(eq(events.id, afterCommit.event.id));
    }
    result = { event: afterCommit.event, calendar };
  }
  return snapshotResult(result);
}
