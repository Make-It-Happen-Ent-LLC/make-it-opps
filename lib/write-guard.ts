import { timingSafeEqual } from "node:crypto";

// Write routes (/api/agent, /api/specs POST) act as the tenant-member
// DJYS_AGENT_SUBJECT, so they must never be open on a deployed origin.
// Local dev (NODE_ENV != production) stays open for the preview dashboard.
// In production they fail closed unless DJYS_DASHBOARD_WRITE_TOKEN is set
// and the caller sends it as `x-djys-write-token`. Replace this shared
// token with verified Neon Auth staff sessions before public launch.
export function writeGuard(req: Request): Response | null {
  if (process.env.NODE_ENV !== "production") return null;
  const expected = process.env.DJYS_DASHBOARD_WRITE_TOKEN ?? "";
  const given = req.headers.get("x-djys-write-token") ?? "";
  const ok =
    expected.length > 0 &&
    given.length === expected.length &&
    timingSafeEqual(Buffer.from(given), Buffer.from(expected));
  if (ok) return null;
  return Response.json(
    { error: "write routes require staff auth (DJYS_DASHBOARD_WRITE_TOKEN) in production" },
    { status: 403 },
  );
}
