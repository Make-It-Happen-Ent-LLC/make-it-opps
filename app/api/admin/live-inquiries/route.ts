import { requireAdminApi } from "@/lib/admin-auth";
import { hasStaffCapability } from "@/lib/authorization";
import { sealAdminInquiriesQuery } from "@/lib/neon-realtime";

export const dynamic = "force-dynamic";
const noStore = { "cache-control": "private, no-store", vary: "Cookie" };

export async function POST() {
  const user = await requireAdminApi();
  if (user instanceof Response) return Response.json({ error: "Sign in required." }, { status: 401, headers: noStore });
  if (!hasStaffCapability(user.role, "snapshot.sales")) {
    return Response.json({ error: "Staff sales access required." }, { status: 403, headers: noStore });
  }
  try {
    return Response.json(await sealAdminInquiriesQuery(), { headers: noStore });
  } catch (error) {
    console.error("Admin live-inquiry query unavailable", error);
    return Response.json({ error: "Live inquiries are temporarily unavailable." }, { status: 503, headers: noStore });
  }
}
