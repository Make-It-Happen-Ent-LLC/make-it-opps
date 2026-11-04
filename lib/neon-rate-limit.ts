import { sql } from "drizzle-orm";
import type { getNeonDb } from "../db/neon";
import { rateLimits } from "../db/neon-schema.ts";

type NeonDatabase = ReturnType<typeof getNeonDb>;

export async function incrementNeonRateLimit(db: NeonDatabase, key: string, windowStart: string): Promise<number> {
  const [row] = await db.insert(rateLimits).values({ key, windowStart, count: 1 })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: { count: sql`${rateLimits.count} + 1`, updatedAt: new Date().toISOString() },
    }).returning({ count: rateLimits.count });
  if (!row) throw new Error("Rate limit update yielded no row");
  return row.count;
}
