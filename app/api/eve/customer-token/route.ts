import { customerEveEnabled } from "../../../../lib/customer-eve-preview";
import { cookies } from "next/headers";
import { getNeonDb } from "../../../../db/neon";
import { enforceNeonPublicRateLimit } from "../../../../lib/neon-public-limit";
import { issueDJYSEveToken, verifyDJYSEveToken } from "../../../../lib/eve-tokens";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!customerEveEnabled(process.env, request.headers)) {
    return Response.json({ error: "Eve concierge is not enabled yet." }, { status: 503 });
  }
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return Response.json({ error: "Same-origin request required." }, { status: 403 });
  }
  try {
    const db = getNeonDb();
    const limit = await enforceNeonPublicRateLimit(db, request, "eve-token", {
      limit: 12, windowMs: 60 * 60 * 1000,
    });
    if (limit) return limit;

    const jar = await cookies();
    const previous = jar.get("djys_eve_visitor")?.value;
    const verified = previous
      ? await verifyDJYSEveToken(`Bearer ${previous}`, "customer")
      : null;
    const token = verified?.subject
      ? previous!
      : await issueDJYSEveToken({
          channel: "customer",
          subject: `visitor_${crypto.randomUUID().replaceAll("-", "")}`,
          expiresIn: "30m",
        });
    if (!verified) {
      jar.set("djys_eve_visitor", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 30 * 60,
      });
    }
    return Response.json({ token }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    console.error("Eve visitor session issue failed", error);
    return Response.json({ error: "Eve customer session is unavailable." }, { status: 503 });
  }
}
