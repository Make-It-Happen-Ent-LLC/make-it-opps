import { fileStore, type SpecStore } from "./store.ts";
import { neonStore } from "./neon-store.ts";

// Specs are authoritative in the DJ YS product DB when
// DATABASE_AUTHENTICATED_URL is set (Neon preview branch locally, product DB
// in production). Without it, local dev falls back to JSON files in specs/.
export const specStoreBackend = process.env.DATABASE_AUTHENTICATED_URL ? "neon" : "file";
export const specStore: SpecStore = specStoreBackend === "neon" ? neonStore : fileStore;
