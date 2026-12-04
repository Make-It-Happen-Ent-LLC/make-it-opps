import type { SessionContext } from "eve/context";
import { and, eq } from "drizzle-orm";
import { getNeonDb } from "../db/neon.ts";
import { staffMembers } from "../db/neon-schema.ts";
import { hasStaffCapability, type StaffCapability } from "./authorization.ts";
import { canUseStaffPreviewCapability, staffEvePreviewEnabled } from "./staff-eve-preview.ts";

function currentCaller(ctx: SessionContext, channel: "customer" | "operations") {
  const current = ctx.session.auth.current;
  const initiator = ctx.session.auth.initiator;
  if (!current || current.principalType !== "user" ||
    current.attributes?.channel !== channel ||
    (initiator && initiator.principalId !== current.principalId)) {
    throw new Error("This Eve session is not authorized for this identity and channel.");
  }
  return current;
}

export function requireEveCustomer(ctx: SessionContext): string {
  const caller = currentCaller(ctx, "customer");
  if (!caller.principalId.startsWith("visitor_")) {
    throw new Error("A verified DJ YS customer agent session is required.");
  }
  return caller.principalId;
}

/** Revalidate a signed Clerk subject against the *current* permissions in Neon. */
export async function resolveEveStaffIdentity(
  subject: string,
  email: string,
): Promise<{ subject: string; role: string; email: string } | null> {
  if (!/^user_[a-zA-Z0-9]+$/.test(subject) || !email.trim()) return null;

  const ownerSubject = process.env.DJYS_BOOTSTRAP_OWNER_SUBJECT?.trim();
  if (ownerSubject && subject === ownerSubject) {
    return { subject, role: "owner", email: email.toLowerCase() };
  }
  const [staff] = await getNeonDb().select({
    role: staffMembers.role, email: staffMembers.email,
  }).from(staffMembers).where(and(
    eq(staffMembers.clerkUserId, subject), eq(staffMembers.active, 1),
  )).limit(1);

  return staff?.email.toLowerCase() === email.toLowerCase()
    ? { subject, role: staff.role, email: staff.email.toLowerCase() }
    : null;
}

export async function requireEveStaff(
  ctx: SessionContext,
  capability: StaffCapability,
): Promise<{ subject: string; role: string; email: string }> {
  if (!staffEvePreviewEnabled() || !canUseStaffPreviewCapability(capability)) {
    throw new Error("Eve staff preview does not allow this CRM action.");
  }
  const caller = currentCaller(ctx, "operations");
  const email = caller.attributes?.email;
  if (typeof email !== "string") throw new Error("A verified Clerk staff identity is required.");
  const staff = await resolveEveStaffIdentity(caller.principalId, email);
  if (!staff || !hasStaffCapability(staff.role, capability)) {
    throw new Error("Staff membership is inactive or lacks permission.");
  }
  return staff;
}
