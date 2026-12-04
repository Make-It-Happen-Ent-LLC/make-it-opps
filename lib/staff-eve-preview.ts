import type { StaffCapability } from "./authorization.ts";

export const staffEvePreviewBranch = "feat/room-cut-shared-controls";

type Environment = Readonly<Record<string, string | undefined>>;

/** The flag is set only on the protected Vercel preview branch; reject known mismatches. */
export function staffEvePreviewEnabled(env: Environment = process.env): boolean {
  return env.VERCEL_ENV === "preview" &&
    env.DJYS_EVE_STAFF_PREVIEW === "true" &&
    (!env.VERCEL_GIT_COMMIT_REF || env.VERCEL_GIT_COMMIT_REF === staffEvePreviewBranch);
}

/** Staff tool execution is read-only in the hosted preview, even after an approval. */
export function canUseStaffPreviewCapability(capability: StaffCapability): boolean {
  return capability === "snapshot.sales";
}
