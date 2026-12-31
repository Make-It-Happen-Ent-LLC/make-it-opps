// Pure staff allowlist logic, shared by dashboard (lib/staff.ts), Eve
// channel (agent/channels/eve.ts), and spec-store. No imports, unit-tested
// in scripts/unit-proof.ts. Fail closed: empty/unset allowlist = nobody.
export function parseStaffIds(raw: string | undefined): string[] {
  return (raw ?? "").split(",").map((v) => v.trim()).filter(Boolean);
}
export function isStaffId(id: string | undefined | null, raw: string | undefined): boolean {
  return !!id && parseStaffIds(raw).includes(id);
}
/** Login email gate: staff domain or the one configured staff email. */
export function isStaffEmail(email: string, configured: string | undefined): boolean {
  const e = email.trim().toLowerCase();
  return /^[a-z0-9._+-]+@makeithappenentllc\.com$/.test(e) ||
    (!!configured && e === configured.trim().toLowerCase());
}
