import { and, eq } from "drizzle-orm";
import { eveSessionOwners } from "../db/neon-schema.ts";
import type { getNeonDb } from "../db/neon.ts";

export type EveSessionChannel = "customer" | "operations";
type Db = ReturnType<typeof getNeonDb>;

const sessionIdPattern = /^[A-Za-z0-9_-]{4,128}$/;

function assertSessionId(id: string) {
  if (!sessionIdPattern.test(id)) throw new Error("Invalid Eve session id.");
}

/**
 * Claims the session on its initial session.started event; a conflicting
 * principal or channel can never override a previous ownership claim.
 */
export async function claimEveSessionOwner(
  db: Db, sessionId: string, channel: EveSessionChannel, principalId: string,
): Promise<boolean> {
  assertSessionId(sessionId);
  if (!principalId) throw new Error("An authenticated Eve session initiator is required.");
  await db.insert(eveSessionOwners)
    .values({ sessionId, channel, principalId })
    .onConflictDoNothing({ target: eveSessionOwners.sessionId });
  return isEveSessionOwner(db,sessionId,channel,principalId);
}

export async function isEveSessionOwner(
  db: Db, sessionId: string, channel: EveSessionChannel, principalId: string,
): Promise<boolean> {
  assertSessionId(sessionId);
  if (!principalId) return false;
  const [session] = await db.select({ id: eveSessionOwners.sessionId })
    .from(eveSessionOwners)
    .where(and(
      eq(eveSessionOwners.sessionId, sessionId),
      eq(eveSessionOwners.channel, channel),
      eq(eveSessionOwners.principalId, principalId),
    )).limit(1);
  return Boolean(session);
}

/**
 * Parse only routes that operate on an existing Eve session (stream, messages,
 * approval responses, cancellation, compaction, etc.). New session creation
 * is checked by the channel's JWT verifier and later records session.started.
 */
export function eveSessionIdFromRequest(request: Request): string | null {
  const path = new URL(request.url).pathname;
  const marker = "/v1/session/";
  const idx = path.indexOf(marker);
  if (idx === -1) return null;
  const remainder = path.slice(idx + marker.length);
  const first = remainder.split("/")[0];
  let decoded: string;
  try { decoded = decodeURIComponent(first); }
  catch { throw new Error("Invalid encoded Eve session id."); }
  assertSessionId(decoded);
  return decoded;
}
