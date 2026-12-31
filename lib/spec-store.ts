import { fileStore, type SpecStore } from "./store.ts";
import { neonFor } from "./neon-store.ts";
import { isStaffId } from "./staff-allowlist.ts";

// Specs are authoritative in the DJ YS product DB when
// DATABASE_AUTHENTICATED_URL is set (Neon preview branch locally, product DB
// in production). Without it, local dev falls back to JSON files in specs/.
// Production never falls back silently: a missing env var there would serve
// stale file specs and write drafts to ephemeral disk, so it fails closed.
export const specStoreBackend = process.env.DATABASE_AUTHENTICATED_URL ? "neon" : "file";

const productionMissingDb: SpecStore = {
  async list() { throw new Error("DATABASE_AUTHENTICATED_URL not set in production: refusing file-store fallback"); },
  async read() { throw new Error("DATABASE_AUTHENTICATED_URL not set in production: refusing file-store fallback"); },
  async saveDraft() { throw new Error("DATABASE_AUTHENTICATED_URL not set in production: refusing file-store fallback"); },
  async publish() { throw new Error("DATABASE_AUTHENTICATED_URL not set in production: refusing file-store fallback"); },
};

export const specStore: SpecStore =
  specStoreBackend === "neon"
    ? neonFor(process.env.NODE_ENV === "production" ? "" : process.env.DJYS_AGENT_SUBJECT ?? "")
    : process.env.NODE_ENV === "production"
      ? productionMissingDb
      : fileStore;

export function staffStore(id?: string): SpecStore {
  if (process.env.NODE_ENV !== "production") return specStore;
  if (!id || !isStaffId(id, process.env.DJYS_STAFF_IDS)) {
    throw new Error("Staff session required");
  }
  return specStoreBackend === "neon" ? neonFor(id) : productionMissingDb;
}
