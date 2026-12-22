import { and, eq } from "drizzle-orm";
import type { getNeonDb } from "../db/neon.ts";
import { auditEvents, automationRuns, bookings, leads, paymentSchedules, proposals, tasks } from "../db/neon-schema.ts";
import { dateForBusinessDisplay } from "./business-time.ts";
import { leadStageForProposalStatus, reconcileBookingPaymentState } from "./workflow-integrity.ts";

type Db = ReturnType<typeof getNeonDb>;
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
const jobs = ["lead_sla_overdue","proposal_expiring","payment_overdue"] as const;
type Job = typeof jobs[number];
const scopes = {lead_sla_overdue:"lead",proposal_expiring:"proposal",payment_overdue:"payment"} as const;
const overdue = (value: string | null, at: string) => Boolean(value && dateForBusinessDisplay(value).getTime() < new Date(at).getTime());

/** Only database-backed operational checks; no external notifications or provider calls. */
async function apply(tx: Tx, job: Job, id: number, at: string): Promise<boolean> {
  if (job === "lead_sla_overdue") {
    const [lead] = await tx.select().from(leads).where(eq(leads.id,id)).for("update").limit(1);
    if (!lead || lead.stage !== "new" || !overdue(lead.nextActionAt,at)) return false;
    const [existing] = await tx.select().from(tasks).where(and(eq(tasks.leadId,id),eq(tasks.title,"Review overdue lead SLA"))).limit(1);
    if (existing) {
      if (existing.status !== "open") await tx.update(tasks).set({status:"open",priority:"urgent",updatedAt:at}).where(eq(tasks.id,existing.id));
    } else await tx.insert(tasks).values({leadId:id,title:"Review overdue lead SLA",priority:"urgent",status:"open",dueAt:at});
    return !existing || existing.status !== "open";
  }
  if (job === "proposal_expiring") {
    const [proposal] = await tx.select().from(proposals).where(eq(proposals.id,id)).for("update").limit(1);
    if (!proposal || !["sent","viewed"].includes(proposal.status) || !overdue(proposal.expiresAt,at)) return false;
    await tx.update(proposals).set({status:"expired",updatedAt:at}).where(eq(proposals.id,id));
    if (proposal.leadId) {
      await tx.update(leads).set({stage:leadStageForProposalStatus("expired"),updatedAt:at})
        .where(and(eq(leads.id,proposal.leadId),eq(leads.stage,proposal.status==="sent"?"proposal_sent":"proposal_viewed")));
    }
    return true;
  }
  const [payment] = await tx.select().from(paymentSchedules).where(eq(paymentSchedules.id,id)).for("update").limit(1);
  if (!payment || payment.status !== "pending" || !overdue(payment.dueAt,at)) return false;
  const [booking] = await tx.select().from(bookings).where(eq(bookings.id,payment.bookingId)).for("update").limit(1);
  if (!booking || booking.status==="canceled") return false;
  const schedule=await tx.select().from(paymentSchedules).where(eq(paymentSchedules.bookingId,booking.id));
  await tx.update(paymentSchedules).set({status:"overdue",updatedAt:at}).where(eq(paymentSchedules.id,id));
  await tx.update(bookings).set({...reconcileBookingPaymentState({totalAmountCents:booking.totalAmountCents,depositAmountCents:booking.depositAmountCents,schedule:schedule.map(row=>row.id===id?{...row,status:"overdue"}:row)}),updatedAt:at}).where(eq(bookings.id,booking.id));
  return true;
}

export async function retryNeonAutomation(tx: Tx, automationId: number, at: string) {
  const [run]=await tx.select().from(automationRuns).where(eq(automationRuns.id,automationId)).for("update").limit(1);
  if (!run || !jobs.includes(run.automationKey as Job)) return null;
  const job=run.automationKey as Job;
  const id=Number(run.entityId);
  if (!Number.isSafeInteger(id)||id<1||run.entityType!==scopes[job]||!["failed","scheduled"].includes(run.status)) return null;
  const applied=await apply(tx,job,id,at);
  const status=applied?"completed":"skipped";
  await tx.update(automationRuns).set({status,startedAt:at,completedAt:at,error:null,updatedAt:at}).where(eq(automationRuns.id,run.id));
  return {automationId,status};
}

export async function runNeonAutomationChecks(db: Db, at: string) {
  const [leadRows,proposalRows,paymentRows]=await Promise.all([
    db.select({id:leads.id,due:leads.nextActionAt}).from(leads).where(eq(leads.stage,"new")),
    db.select({id:proposals.id,due:proposals.expiresAt,status:proposals.status}).from(proposals),
    db.select({id:paymentSchedules.id,due:paymentSchedules.dueAt}).from(paymentSchedules).where(eq(paymentSchedules.status,"pending")),
  ]);
  const candidates: Array<{job:Job;id:number}> = [
    ...leadRows.filter(r=>overdue(r.due,at)).map(r=>({job:"lead_sla_overdue" as const,id:r.id})),
    ...proposalRows.filter(r=>["sent","viewed"].includes(r.status)&&overdue(r.due,at)).map(r=>({job:"proposal_expiring" as const,id:r.id})),
    ...paymentRows.filter(r=>overdue(r.due,at)).map(r=>({job:"payment_overdue" as const,id:r.id})),
  ];
  let completed=0;
  for (const {job,id} of candidates) {
    const applied = await db.transaction(async (tx) => {
      if (!await apply(tx,job,id,at)) return false;
      await tx.insert(automationRuns).values({automationKey:job,status:"completed",entityType:scopes[job],entityId:String(id),scheduledAt:at,startedAt:at,completedAt:at,updatedAt:at});
      await tx.insert(auditEvents).values({actorEmail:"system-automation",action:"automation.completed",entityType:scopes[job],entityId:String(id),dataJson:JSON.stringify({job})});
      return true;
    });
    if (applied) completed++;
  }
  return {completed};
}
