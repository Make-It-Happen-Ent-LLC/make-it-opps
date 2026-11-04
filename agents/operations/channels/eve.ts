import { eveChannel, defaultEveAuth } from "eve/channels/eve";
import type { AuthFn } from "eve/channels/auth";
import { verifyDJYSEveToken } from "../../../lib/eve-tokens";
import { resolveEveStaffIdentity } from "../../../lib/eve-access";

function staffToken(): AuthFn<Request> {
  return async (request) => {
    if (process.env.DJYS_EVE_ENABLED !== "true") return null;
    const identity = await verifyDJYSEveToken(request.headers.get("authorization"), "operations");
    if (!identity?.email) return null;
    // Revalidate current membership on every HTTP request, including streams.
    const staff = await resolveEveStaffIdentity(identity.subject, identity.email);
    if (!staff) return null;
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
  onMessage(ctx) {
    return { auth: defaultEveAuth(ctx) };
  },
});
