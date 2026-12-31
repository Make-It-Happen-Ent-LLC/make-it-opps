import { createNeonAuth } from "@neondatabase/auth/next/server";
import { isStaffId } from "./staff-allowlist.ts";
export { parseStaffIds, isStaffId, isStaffEmail } from "./staff-allowlist.ts";

export function staffAuth() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  return baseUrl && secret ? createNeonAuth({ baseUrl, cookies: { secret } }) : null;
}

export function allowedStaff(id?: string) {
  return isStaffId(id, process.env.DJYS_STAFF_IDS);
}

export async function staffId() {
  const auth = staffAuth();
  if (!auth) return null;
  const session = await auth.getSession();
  const id = session.data?.user.id;
  return session.data?.user.emailVerified && id && allowedStaff(id) ? id : null;
}
