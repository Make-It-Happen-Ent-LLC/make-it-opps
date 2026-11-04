import "server-only";
import { createRealtime, rawSql } from "@neon/realtime/server";

export interface LiveInquiryRow {
  id: number;
  event_type: string;
  event_date: string | null;
  stage: string;
  priority: string;
  created_at: string;
}

/** Only call after staff capability verification; sealing creates a short-lived bearer capability. */
export async function sealAdminInquiriesQuery() {
  const secret = process.env.NEON_REALTIME_SECRET;
  const endpoint = process.env.NEON_REALTIME_URL;
  if (!secret || !endpoint) throw new Error("Neon Realtime is not configured");
  const url = new URL(endpoint);
  if (url.protocol !== "https:" || !url.hostname.endsWith(".neon.tech")) {
    throw new Error("Neon Realtime endpoint must be HTTPS on neon.tech");
  }
  const realtime = createRealtime({ secret, db: "neondb" });
  const query = rawSql<LiveInquiryRow>(
    "SELECT id, event_type, event_date, stage, priority, created_at FROM leads ORDER BY id DESC LIMIT 50",
  );
  return { sealedQuery: await realtime.seal({ query }), url: endpoint.replace(/^https:/, "wss:") };
}
