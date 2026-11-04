import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

export function getD1Binding(): D1Database {
  const binding = (env as unknown as { DB?: D1Database }).DB;
  if (!binding) {
    throw new Error(
      "Cloudflare D1 binding `DB` is unavailable. Provision the ChatGPT Sites D1 binding named DB before using persistent features.",
    );
  }
  return binding;
}

export function getDb() {
  return drizzle(getD1Binding(), { schema });
}

export type DjYsDb = ReturnType<typeof getDb>;

export function getFileBucket(): R2Bucket {
  const binding = (env as unknown as { FILES?: R2Bucket }).FILES;
  if (!binding) {
    throw new Error(
      "Cloudflare R2 binding `FILES` is unavailable. Provision the ChatGPT Sites R2 binding named FILES before using uploads.",
    );
  }
  return binding;
}
