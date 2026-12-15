import { sql } from "drizzle-orm";
import { getNeonDb } from "@/db/neon";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store" };

// A temporary smoke route for this one Vercel branch; no data or credentials are returned.
export async function GET() {
  if (process.env.VERCEL_ENV !== "preview" || process.env.VERCEL_GIT_COMMIT_REF !== "review/djys-preview-neon-isolation") {
    return new Response(null, { status: 404, headers });
  }
  try {
    const rows = await getNeonDb().execute(sql`select to_regclass('public.leads') is not null and exists (select 1 from drizzle.__drizzle_migrations where hash = 'd65e67e7044a438e328ae58ca7f9825d3d25c6412c7ada3b7b0255edbb8ae0e1' and created_at = 1793770421193) as ready`);
    return new Response(rows[0]?.ready === true ? "Preview Neon baseline verified" : "Preview Neon baseline missing", { status: rows[0]?.ready === true ? 200 : 503, headers });
  } catch (error) {
    const configurationRejected = error instanceof Error && /^Preview database (configuration|host)/.test(error.message);
    return new Response(configurationRejected ? "Preview Neon configuration refused" : "Preview Neon query failed", { status: 503, headers });
  }
}
