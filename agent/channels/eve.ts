import { eveChannel } from "eve/channels/eve";
import { localDev, type AuthFn } from "eve/channels/auth";
import { isStaffId } from "../../lib/staff-allowlist";

const staff: AuthFn = async (request) => {
  const base = process.env.NEON_AUTH_BASE_URL;
  const cookie = request.headers.get("cookie")?.split(";")
    .map(value => value.trim())
    .find(value => value.startsWith("__Secure-neon-auth.session_token="));
  if (!base || !cookie) return null;
  const response = await fetch(base.replace(/\/$/, "") + "/get-session", {
    headers: { cookie }, redirect: "error", cache: "no-store",
  });
  if (!response.ok) return null;
  const data = await response.json();
  const id = data?.user?.id;
  if (data?.user?.emailVerified !== true || typeof id !== "string" || !id || data?.session?.userId !== id ||
      !isStaffId(id, process.env.DJYS_STAFF_IDS)) return null;
  return { authenticator: "neon", principalId: id, subject: id,
    principalType: "user", attributes: {} };
};

export default eveChannel({
  uploadPolicy: "disabled",
  auth: process.env.NODE_ENV === "production" ? [staff] : [localDev()],
});
