import { customerEveEnabled } from "../../../lib/customer-eve-preview";
import { eveChannel, defaultEveAuth } from "eve/channels/eve";
import type { AuthFn } from "eve/channels/auth";
import { verifyDJYSEveToken } from "../../../lib/eve-tokens";
import { getNeonDb } from "../../../db/neon";
import {
  claimEveSessionOwner, eveSessionIdFromRequest, isEveSessionOwner,
} from "../../../lib/eve-session-ownership";

function customerToken(): AuthFn<Request> {
  return async (request) => {
    if (!customerEveEnabled(process.env, request.headers)) return null;
    const identity = await verifyDJYSEveToken(request.headers.get("authorization"), "customer");
    if (!identity) return null;
    const sessionId = eveSessionIdFromRequest(request);
    if (sessionId && !await isEveSessionOwner(getNeonDb(),sessionId,"customer",identity.subject)) {
      return null;
    }
    return {
      authenticator: "djys-visitor-jwt",
      issuer: "dj-ys-native-migration",
      principalId: identity.subject,
      principalType: "user" as const,
      subject: identity.subject,
      attributes: { channel: "customer" },
    };
  };
}

export default eveChannel({
  uploadPolicy: "disabled",
  auth: [customerToken()],
  async onMessage(ctx) {
    const caller = ctx.eve.caller;
    if (!caller || caller.attributes?.channel !== "customer") {
      throw new Error("A verified customer caller is required.");
    }
    if (ctx.eve.sessionId && !await isEveSessionOwner(getNeonDb(), ctx.eve.sessionId,
      "customer", caller.principalId)) {
      throw new Error("This Eve conversation belongs to a different visitor.");
    }
    return { auth: defaultEveAuth(ctx) };
  },
  events: {
    async "session.started"(_event, ctx) {
      const initiator = ctx.session.auth.initiator;
      if (initiator?.attributes?.channel !== "customer" ||
        !await claimEveSessionOwner(getNeonDb(),ctx.session.id,"customer",initiator.principalId)) {
        throw new Error("Eve customer session could not be bound to its creator.");
      }
    },
  },
});
