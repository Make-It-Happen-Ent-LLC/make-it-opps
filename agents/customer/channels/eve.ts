import { eveChannel, defaultEveAuth } from "eve/channels/eve";
import type { AuthFn } from "eve/channels/auth";
import { verifyDJYSEveToken } from "../../../lib/eve-tokens";

function customerToken(): AuthFn<Request> {
  return async (request) => {
    if (process.env.DJYS_EVE_ENABLED !== "true") return null;
    const identity = await verifyDJYSEveToken(request.headers.get("authorization"), "customer");
    if (!identity) return null;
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
  onMessage(ctx) {
    return { auth: defaultEveAuth(ctx) };
  },
});
