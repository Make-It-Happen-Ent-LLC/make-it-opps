import { requireAdminApi } from "../../../../lib/admin-auth";
import { issueDJYSEveToken } from "../../../../lib/eve-tokens";
import { staffEvePreviewEnabled } from "../../../../lib/staff-eve-preview";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!staffEvePreviewEnabled()) {
    return Response.json({ error: "Eve staff operations are not enabled yet." }, { status: 503 });
  }
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return Response.json({ error: "Same-origin request required." }, { status: 403 });
  }
  const staff = await requireAdminApi();
  if (staff instanceof Response) return staff;
  try {
    const token = await issueDJYSEveToken({
      channel: "operations",
      subject: staff.providerSubject,
      email: staff.email,
    });
    return Response.json({ token }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    console.error("Eve operations session issue failed", error);
    return Response.json({ error: "Eve staff session is unavailable." }, { status: 503 });
  }
}
