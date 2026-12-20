import { SignJWT, jwtVerify } from "jose";
import { isAuthProviderSubject } from "./auth-identity.ts";

export type DJYSEveChannel = "customer" | "operations";
export type DJYSEveIdentity = {
  subject: string;
  channel: DJYSEveChannel;
  email?: string;
};

const issuer = "dj-ys-native-migration";

function signingKey(): Uint8Array {
  const value = process.env.DJYS_EVE_SESSION_SECRET ?? "";
  if (value.length < 32) throw new Error("DJ YS Eve signing secret is not configured securely.");
  return new TextEncoder().encode(value);
}

export async function issueDJYSEveToken(
  identity: DJYSEveIdentity & { expiresIn?: string },
): Promise<string> {
  if (identity.channel === "operations" &&
    (!isAuthProviderSubject(identity.subject) || !identity.email)) {
    throw new Error("A verified Neon Auth staff identity is required.");
  }
  if (identity.channel === "customer" && !/^visitor_[a-zA-Z0-9-]+$/.test(identity.subject)) {
    throw new Error("Invalid customer visitor identity.");
  }
  const expiresIn = identity.expiresIn ?? "10m";
  return new SignJWT({
    channel: identity.channel,
    ...(identity.channel === "operations" ? { email: identity.email?.toLowerCase() } : {}),
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(identity.subject)
    .setIssuer(issuer)
    .setAudience(`djys-eve-${identity.channel}`)
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(signingKey());
}

export async function verifyDJYSEveToken(
  bearer: string | null,
  channel: DJYSEveChannel,
): Promise<DJYSEveIdentity | null> {
  if (!bearer?.startsWith("Bearer ")) return null;
  try {
    const { payload } = await jwtVerify(bearer.slice(7), signingKey(), {
      issuer,
      audience: `djys-eve-${channel}`,
      algorithms: ["HS256"],
      clockTolerance: "5 seconds",
    });
    if (payload.channel !== channel || typeof payload.sub !== "string") return null;
    if (channel === "operations" &&
      (!isAuthProviderSubject(payload.sub) || typeof payload.email !== "string")) return null;
    if (channel === "customer" && !/^visitor_[a-zA-Z0-9-]+$/.test(payload.sub)) return null;
    return {
      channel,
      subject: payload.sub,
      ...(channel === "operations" ? { email: String(payload.email).toLowerCase() } : {}),
    };
  } catch {
    return null;
  }
}
