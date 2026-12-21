import { and, eq, inArray } from "drizzle-orm";
import type { getNeonDb } from "../db/neon.ts";
import {
  auditEvents, contacts, leads, packages, proposalItems, proposals,
} from "../db/neon-schema.ts";
import { requestContractHandoff, proposalResponseMessage, type ContractHandoffStatus } from "./proposal-response.ts";
import { leadStageForProposalStatus } from "./workflow-integrity.ts";

type Db = ReturnType<typeof getNeonDb>;
const activeStatuses = ["sent", "viewed"];
const now = () => new Date().toISOString();

async function expireIfPast(db: Db, proposal: typeof proposals.$inferSelect) {
  if (!proposal.expiresAt || new Date(proposal.expiresAt) > new Date() ||
    ["accepted", "declined", "expired"].includes(proposal.status)) return false;
  const [changed] = await db.transaction(async (tx) => {
    const [changed] = await tx.update(proposals).set({
      status: "expired", updatedAt: now(),
    }).where(and(eq(proposals.id, proposal.id), inArray(proposals.status, activeStatuses)))
      .returning({ id: proposals.id, leadId: proposals.leadId });
    if (changed) {
      await tx.insert(auditEvents).values({
        actorEmail: "system", action: "proposal.expired", entityType: "proposal",
        entityId: String(proposal.id), dataJson: JSON.stringify({ proposalId: proposal.id }),
      });
      if (changed.leadId) await tx.update(leads).set({
        stage: leadStageForProposalStatus("expired"), updatedAt: now(),
      }).where(eq(leads.id, changed.leadId));
    }
    return [changed];
  });
  return Boolean(changed);
}

export async function loadNeonPublicProposal(db: Db, token: string) {
  const [proposal] = await db.select().from(proposals).where(eq(proposals.publicToken, token)).limit(1);
  if (!proposal || proposal.status === "draft") return null;

  if (proposal.expiresAt && new Date(proposal.expiresAt) <= new Date()) {
    await expireIfPast(db, proposal);
  } else if (proposal.status === "sent") {
    await db.transaction(async (tx) => {
      const [changed] = await tx.update(proposals).set({ status: "viewed", viewedAt: now(), updatedAt: now() })
        .where(and(eq(proposals.id, proposal.id), eq(proposals.status, "sent")))
        .returning({ id: proposals.id, leadId: proposals.leadId });
      if (!changed) return;
      await tx.insert(auditEvents).values({
        actorEmail: "system", action: "proposal.viewed", entityType: "proposal",
        entityId: String(changed.id), dataJson: JSON.stringify({ proposalId: changed.id }),
      });
      if (changed.leadId) await tx.update(leads).set({ stage: leadStageForProposalStatus("viewed"), updatedAt: now() })
        .where(eq(leads.id, changed.leadId));
    });
  }

  const [current] = await db.select().from(proposals).where(eq(proposals.id, proposal.id)).limit(1);
  const [lead] = current?.leadId ? await db.select().from(leads).where(eq(leads.id, current.leadId)).limit(1) : [];
  const [contact] = lead?.contactId ? await db.select().from(contacts).where(eq(contacts.id, lead.contactId)).limit(1) : [];
  const [pkg] = current?.packageId ? await db.select().from(packages).where(eq(packages.id, current.packageId)).limit(1) : [];
  const items = await db.select().from(proposalItems).where(eq(proposalItems.proposalId, proposal.id));
  const saved = items.slice().sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)[0];
  const scoped = pkg && saved ? { ...pkg, name: saved.label, description: saved.description ?? saved.label } : pkg;
  return { proposal: current ?? proposal, lead, contact, pkg: scoped, items };
}

class ResponseFailure extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}

export async function respondToNeonProposal(
  db: Db,
  input: { token: string; action: "accept" | "decline" },
): Promise<Response> {
  const nextStatus = input.action === "accept" ? "accepted" : "declined";
  let proposalId = 0;
  let leadId: number | null = null;
  let totalAmountCents = 0;
  try {
    const result = await db.transaction(async (tx) => {
      const [proposal] = await tx.select().from(proposals)
        .where(eq(proposals.publicToken, input.token)).for("update").limit(1);
      if (!proposal) throw new ResponseFailure("Proposal not found.", 404);
      proposalId = proposal.id;
      leadId = proposal.leadId;
      totalAmountCents = proposal.totalAmountCents;
      if (["accepted", "declined"].includes(proposal.status)) return { status: proposal.status, unchanged: true };
      if (proposal.status === "draft") throw new ResponseFailure("This proposal has not been sent for a response.", 409);
      if (proposal.status === "expired") throw new ResponseFailure("This proposal has expired.", 409);
      if (proposal.expiresAt && new Date(proposal.expiresAt) <= new Date()) {
        await tx.update(proposals).set({ status: "expired", updatedAt: now() }).where(eq(proposals.id, proposal.id));
        await tx.insert(auditEvents).values({
          actorEmail: "system", action: "proposal.expired", entityType: "proposal",
          entityId: String(proposal.id), dataJson: JSON.stringify({ proposalId: proposal.id }),
        });
        if (proposal.leadId) await tx.update(leads).set({
          stage: leadStageForProposalStatus("expired"), updatedAt: now(),
        }).where(eq(leads.id, proposal.leadId));
        return { status: "expired", unchanged: true };
      }
      if (!activeStatuses.includes(proposal.status)) throw new ResponseFailure("Proposal is not available for response.", 409);
      const at = now();
      await tx.update(proposals).set({
        status: nextStatus, updatedAt: at, ...(nextStatus === "accepted" ? { acceptedAt: at } : {}),
      }).where(eq(proposals.id, proposal.id));
      if (proposal.leadId) await tx.update(leads).set({
        stage: leadStageForProposalStatus(nextStatus), updatedAt: at,
      }).where(eq(leads.id, proposal.leadId));
      await tx.insert(auditEvents).values({
        actorEmail: "public-proposal", action: `proposal.${nextStatus}`,
        entityType: "proposal", entityId: String(proposal.id),
        dataJson: JSON.stringify({ proposalId: proposal.id, action: input.action }),
      });
      return { status: nextStatus, unchanged: false };
    });

    if (result.status === "expired") {
      return Response.json({ error: "This proposal has expired. Contact DJ YS for an updated version." }, { status: 409 });
    }
    if (result.unchanged) return Response.json({ status: result.status, message: "This proposal already has a recorded response." });

    let contractHandoff: ContractHandoffStatus | "not_applicable" = "not_applicable";
    if (nextStatus === "accepted") {
      const handoff = await requestContractHandoff({
        url: process.env.CONTRACT_WEBHOOK_URL,
        secret: process.env.CONTRACT_WEBHOOK_SECRET,
        proposalId, leadId, totalAmountCents,
      });
      contractHandoff = handoff.status;
      if (handoff.status === "failed") {
        console.error("Neon proposal contract handoff failed", { proposalId, httpStatus: handoff.httpStatus ?? null });
        try {
          await db.insert(auditEvents).values({
            actorEmail: "system", action: "proposal.contract_handoff_failed",
            entityType: "proposal", entityId: String(proposalId),
            dataJson: JSON.stringify({ leadId, httpStatus: handoff.httpStatus ?? null }),
          });
        } catch (auditError) { console.error("Proposal handoff failure audit failed", auditError); }
      }
    }
    return Response.json({
      status: result.status,
      ...(nextStatus === "accepted" ? { contractHandoff } : {}),
      message: proposalResponseMessage(nextStatus, contractHandoff),
    });
  } catch (error) {
    if (error instanceof ResponseFailure) return Response.json({ error: error.message }, { status: error.status });
    console.error("Neon proposal response failed", error);
    return Response.json({ error: "Your response could not be recorded right now." }, { status: 500 });
  }
}
