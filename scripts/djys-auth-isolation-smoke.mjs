import { pathToFileURL } from "node:url";

const DJYS_PREVIEW_HOST = /^dj-ys-sites-migration-[a-z0-9-]+-johnnyc\.vercel\.app$/;
const DJYS_PRODUCTION_HOSTS = new Set([
  "dj-ys-sites-migration-johnnyc.vercel.app",
  "dj-ys-sites-migration-git-main-johnnyc.vercel.app",
]);

function fail(code) {
  throw new Error(code);
}

/**
 * Requires explicit origin pinning and two distinct authenticated Neon Auth accounts.
 * Nothing here logs cookies, subjects, response bodies or bypass credentials.
 */
export function validateAuthSmokeConfig({
  origin,
  expectedHostname,
  ownerCookie,
  outsiderCookie,
  ownerSubject,
  outsiderSubject,
  bypassToken = "",
  previewDeploymentVerified = false,
} = {}) {
  if (typeof origin !== "string" || typeof expectedHostname !== "string") fail("invalid_preview_origin");
  let parsed;
  try { parsed = new URL(origin); } catch { fail("invalid_preview_origin"); }
  if (parsed.protocol !== "https:" || parsed.origin !== origin ||
      parsed.hostname !== expectedHostname ||
      !DJYS_PREVIEW_HOST.test(parsed.hostname) ||
      DJYS_PRODUCTION_HOSTS.has(parsed.hostname) ||
      parsed.username || parsed.password || parsed.port ||
      parsed.search || parsed.hash) fail("invalid_preview_origin");
  if (previewDeploymentVerified !== true) fail("preview_deployment_source_not_verified");

  const validCookie = (value) =>
    typeof value === "string" && /^__session=[^;\s]+$/.test(value);
  const validSubject = (value) =>
    typeof value === "string" && /^user_[A-Za-z0-9_-]{3,}$/.test(value);
  if (!validCookie(ownerCookie) || !validCookie(outsiderCookie) ||
      ownerCookie === outsiderCookie || !validSubject(ownerSubject) ||
      !validSubject(outsiderSubject) || ownerSubject === outsiderSubject) {
    fail("distinct_authenticated_sessions_required");
  }
  if (typeof bypassToken !== "string" || /[\r\n]/.test(bypassToken)) {
    fail("invalid_bypass_secret");
  }
  return { origin, ownerCookie, outsiderCookie, ownerSubject, outsiderSubject, bypassToken };
}

export async function runAuthIsolationSmoke(rawConfig, { fetchImpl = fetch } = {}) {
  const config = validateAuthSmokeConfig(rawConfig);
  const checks = [];

  async function get(path, cookie, checkName, accept) {
    const headers = { Cookie: cookie, Accept: accept, "Cache-Control": "no-store" };
    if (config.bypassToken) headers["x-vercel-protection-bypass"] = config.bypassToken;
    try {
      return await fetchImpl(config.origin + path, {
        method: "GET", headers, credentials: "omit", redirect: "manual",
        signal: AbortSignal.timeout(10000),
      });
    } catch {
      fail(checkName + "_network_error");
    }
  }

  async function rejectVercelProtection(response) {
    if (![401, 403].includes(response.status)) return;
    let payload;
    try { payload = await response.clone().json(); } catch { return; }
    if (payload?.message === "Protected by Vercel Authentication" ||
        payload?.protection?.vercel_auth_enabled === true) {
      fail("vercel_deployment_protection_intercepted");
    }
  }

  async function verifyIdentity(role, cookie, subject) {
    const name = role + "_identity";
    const response = await get("/account", cookie, name, "text/html");
    if (response.status !== 200) fail(name + "_failed");
    let html;
    try { html = await response.text(); } catch { fail(name + "_failed"); }
    const subjectInAccount = new RegExp("<code\\b[^>]*>\\s*" + subject + "\\s*</code>");
    if (!html.includes("Neon Auth user ID") || !subjectInAccount.test(html)) {
      fail(name + "_failed");
    }
    checks.push(name);
  }

  await verifyIdentity("owner", config.ownerCookie, config.ownerSubject);
  await verifyIdentity("outsider", config.outsiderCookie, config.outsiderSubject);

  const ownerResponse = await get("/api/admin/snapshot", config.ownerCookie,
    "owner_admin", "application/json");
  await rejectVercelProtection(ownerResponse);
  if (ownerResponse.status !== 200) fail("owner_admin_unavailable");
  let ownerPayload;
  try { ownerPayload = await ownerResponse.clone().json(); }
  catch { fail("owner_admin_invalid_json"); }
  if (ownerPayload?.user?.role !== "owner") fail("owner_role_not_owner");
  if (ownerPayload?.user?.providerSubject !== config.ownerSubject) fail("owner_subject_mismatch");
  checks.push("owner_admin_access");

  const outsiderResponse = await get("/api/admin/snapshot", config.outsiderCookie,
    "outsider_admin", "application/json");
  await rejectVercelProtection(outsiderResponse);
  if (outsiderResponse.status !== 401) fail("outsider_admin_not_denied");
  let outsiderPayload;
  try { outsiderPayload = await outsiderResponse.clone().json(); }
  catch { fail("outsider_admin_invalid_json"); }
  if (outsiderPayload?.error !== "Admin authorization required.") {
    fail("outsider_application_denial_unverified");
  }
  checks.push("outsider_admin_denied");

  return { ok: true, checks };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runAuthIsolationSmoke({
    origin: process.env.DJYS_PREVIEW_ORIGIN,
    expectedHostname: process.env.DJYS_EXPECTED_PREVIEW_HOST,
    ownerCookie: process.env.DJYS_OWNER_SESSION_COOKIE,
    outsiderCookie: process.env.DJYS_OUTSIDER_SESSION_COOKIE,
    ownerSubject: process.env.DJYS_OWNER_AUTH_SUBJECT,
    outsiderSubject: process.env.DJYS_OUTSIDER_AUTH_SUBJECT,
    bypassToken: process.env.DJYS_VERCEL_AUTOMATION_BYPASS || "",
    previewDeploymentVerified: process.env.DJYS_PREVIEW_DEPLOYMENT_VERIFIED === "true",
  }).then(
    (result) => console.log(JSON.stringify(result)),
    (error) => {
      // Only static error codes can escape this harness; never log provider errors.
      console.error("AUTH_ISOLATION_SMOKE_FAILED: " + error.message);
      process.exitCode = 1;
    },
  );
}
