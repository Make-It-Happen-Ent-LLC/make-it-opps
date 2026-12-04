import { eveChannel, defaultEveAuth } from "eve/channels/eve";
import type { AuthFn } from "eve/channels/auth";
import { verifyDJYSEveToken } from "../../../lib/eve-tokens";
import { resolveEveStaffIdentity } from "../../../lib/eve-access";
import { getNeonDb } from "../../../db/neon";
import { staffEvePreviewEnabled } from "../../../lib/staff-eve-preview";
import {
  claimEveSessionOwner, eveSessionIdFromRequest, isEveSessionOwner,
} from "../../../lib/eve-session-ownership";

function staffToken(): AuthFn<Request> {
  return async (request) => {
    if (!staffEvePreviewEnabled()) return null;
    const identity = await verifyDJYSEveToken(request.headers.get("authorization"), "operations");
    if (!identity?.email) return null;
    // Verify active Clerk-bound permissions on every request, including streams.
    const staff = await resolveEveStaffIdentity(identity.subject, identity.email);
    if (!staff) return null;
    const sessionId = eveSessionIdFromRequest(request);
    if (sessionId && !await isEveSessionOwner(getNeonDb(),sessionId,"operations",identity.subject)) {
      return null;
    }
    return {
      authenticator: "djys-clerk-session-jwt",
      issuer: "dj-ys-native-migration",
      principalId: identity.subject,
      principalType: "user" as const,
      subject: identity.subject,
      attributes: { channel: "operations", email: staff.email },
    };
  };
}

export default eveChannel({
  uploadPolicy: "disabled",
  auth: [staffToken()],
  async onMessage(ctx) {
    const caller = ctx.eve.caller;
    if (!caller || caller.attributes?.channel !== "operations") {
      throw new Error("A verified staff caller is required.");
    }
    if (ctx.eve.sessionId && !await isEveSessionOwner(getNeonDb(),ctx.eve.sessionId,
      "operations",caller.principalId)) {
      throw new Error("This Eve operations session belongs to another staff member.");
    }
    return { auth: defaultEveAuth(ctx) };
  },
  events: {
    async "session.started"(_event, ctx) {
      const initiator = ctx.session.auth.initiator;
      if (initiator?.attributes?.channel !== "operations" ||
        !await claimEveSessionOwner(getNeonDb(),ctx.session.id,"operations",initiator.principalId)) {
        throw new Error("Eve operations session could not be bound to its creator.");
      }
    },
  },
});
