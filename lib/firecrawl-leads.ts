import { z } from "zod";
import Firecrawl from "@mendable/firecrawl-js";

export const leadSearchSchema = z.object({
  query: z.string().trim().min(3).max(160).refine(
    (value) => !value.includes("@") && !/https?:\/\//i.test(value),
    "Search for business categories and locations, not email addresses or URLs.",
  ),
}).strict();

export type LeadSearchResult = {
  title: string; url: string; description: string;
  signal: "possible_request" | "unconfirmed";
};

/** Search public business pages. Results are unverified external data, not CRM leads. */
export async function searchPublicBusinesses(query: string): Promise<LeadSearchResult[]> {
  const parsed = leadSearchSchema.parse({ query });
  const key = process.env.FIRECRAWL_API_KEY?.trim();
  if (!key) throw new Error("Firecrawl is not configured.");

  const client = new Firecrawl({
    apiKey: key, apiUrl: "https://api.firecrawl.dev", timeoutMs: 20000, maxRetries: 1,
  });
  let body: unknown;
  try {
    body = await client.search(`${parsed.query} event DJ "looking for" OR "need" OR "hiring"`, { limit: 10, sources: [{ type: "web" }], timeout: 15000 });
  } catch {
    throw new Error("Firecrawl search is temporarily unavailable.");
  }
  const resultSchema = z.object({
    web: z.array(z.object({
      title: z.string().optional(), description: z.string().optional(), url: z.string(),
    })).optional(),
  });
  const result = resultSchema.safeParse(body);
  if (!result.success) throw new Error("Firecrawl returned an invalid response.");
  return (result.data.web ?? []).flatMap((item): LeadSearchResult[] => {
    try {
      const url = new URL(item.url);
      if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return [];
      const title = (item.title || url.hostname).slice(0, 200);
      const description = (item.description || "").slice(0, 500);
      const text = `${title} ${description}`;
      const request = /\b(?:looking for|need(?:s|ed)?|seeking|hiring|hire)\b.{0,45}\b(?:dj|disc jockey)\b/i.test(text);
      const uncertain = /\b(?:not|never|no longer|already booked|found a|don't|do not|how to|tips for)\b/i.test(text);
      return [{ title, url: url.href, description, signal: request && !uncertain ? "possible_request" : "unconfirmed" }];
    } catch { return []; }
  }).sort((a, b) => Number(b.signal === "possible_request") - Number(a.signal === "possible_request")).slice(0, 10);
}
