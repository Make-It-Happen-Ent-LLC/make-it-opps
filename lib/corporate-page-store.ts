import { eq } from "drizzle-orm";
import { getNeonDb } from "@/db/neon";
import { contentPages } from "@/db/neon-schema";
import { defaultCorporateContent, safeCorporateContent, type CorporateContent } from "@/lib/corporate-experience";

export const corporateContentSlug = "corporate-events:json-render";

/** Published content only. Database failures must never break indexable pages. */
export async function readCorporateContent(): Promise<CorporateContent> {
  if (!process.env.DATABASE_URL) return defaultCorporateContent;
  try {
    const [row] = await getNeonDb().select({ status: contentPages.status, bodyJson: contentPages.bodyJson })
      .from(contentPages).where(eq(contentPages.slug, corporateContentSlug)).limit(1);
    if (!row || row.status !== "published") return defaultCorporateContent;
    return safeCorporateContent(JSON.parse(row.bodyJson));
  } catch (error) {
    console.error("Corporate published content unavailable, using verified default", error instanceof Error ? error.name : "unknown");
    return defaultCorporateContent;
  }
}
