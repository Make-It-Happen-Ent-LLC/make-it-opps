// Neon Data API client (DJ YS backend only, render schema).
// Server-side only. The Data API is the anonymous/public surface: RLS lets
// `anonymous` read published content and insert a fresh lead, nothing else
// (see neon 0002_rls policies). Staff/spec writes stay on direct PG
// (lib/neon-store.ts) — this client never carries a staff credential.
//
// Consistency guard: NEON_DATA_API_URL must belong to the same Neon branch
// as NEON_AUTH_BASE_URL. Branch endpoints share the `ep-<words>-<id>` host
// prefix; a stale URL from another project/branch (the pre-consolidation
// preview project) fails closed instead of silently writing leads to the
// wrong DJ YS database. Set NEON_DATA_API_EXPECTED_HOST to pin explicitly.

export type DataApiConfig =
  | { ok: true; apiUrl: string; authBaseUrl: string }
  | { ok: false; reason: string };

/** Neon branch endpoint prefix (`ep-<words>-<id>`) of a branch URL — the
 *  shared stale-branch guard anchor (Data API, Auth, direct-PG leads). */
export function neonEndpointId(url: string): string | null {
  try {
    const host = new URL(url).hostname;
    const m = host.match(/^(ep-[a-z]+-[a-z]+-[a-z0-9]+)/);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}

export function dataApiConfig(env: Record<string, string | undefined> = process.env): DataApiConfig {
  const apiUrl = env.NEON_DATA_API_URL?.replace(/\/$/, "");
  const authBaseUrl = env.NEON_AUTH_BASE_URL?.replace(/\/$/, "");
  if (!apiUrl) return { ok: false, reason: "NEON_DATA_API_URL not set" };
  if (!authBaseUrl) return { ok: false, reason: "NEON_AUTH_BASE_URL not set" };
  let apiHost: string;
  try {
    apiHost = new URL(apiUrl).hostname;
  } catch {
    return { ok: false, reason: "NEON_DATA_API_URL is not a valid URL" };
  }
  const expected = env.NEON_DATA_API_EXPECTED_HOST;
  if (expected && apiHost !== expected)
    return { ok: false, reason: "NEON_DATA_API_URL host does not match NEON_DATA_API_EXPECTED_HOST (stale branch env?)" };
  const apiEp = neonEndpointId(apiUrl);
  const authEp = neonEndpointId(authBaseUrl);
  if (apiEp && authEp && apiEp !== authEp)
    return { ok: false, reason: "NEON_DATA_API_URL and NEON_AUTH_BASE_URL are on different Neon branches (stale branch env?)" };
  return { ok: true, apiUrl, authBaseUrl };
}

type FetchFn = typeof fetch;

/** Anonymous JWT from Neon Auth (role=anonymous, RLS-scoped). */
export async function anonymousToken(cfg: Extract<DataApiConfig, { ok: true }>, fetchFn: FetchFn = fetch): Promise<string> {
  const r = await fetchFn(`${cfg.authBaseUrl}/token/anonymous`, { cache: "no-store" });
  if (!r.ok) throw new Error(`Neon Auth anonymous token failed (${r.status})`);
  const body = (await r.json().catch(() => ({}))) as { token?: string; access_token?: string };
  const jwt = body.token ?? body.access_token;
  if (!jwt) throw new Error("Neon Auth anonymous token missing in response");
  return jwt;
}

export async function dataApiRequest(
  cfg: Extract<DataApiConfig, { ok: true }>,
  jwt: string,
  path: string,
  init: { method?: string; body?: unknown; prefer?: string } = {},
  fetchFn: FetchFn = fetch,
): Promise<{ status: number; body: unknown }> {
  const r = await fetchFn(`${cfg.apiUrl}/${path}`, {
    method: init.method ?? "GET",
    headers: {
      accept: "application/json",
      "accept-profile": "render",
      "content-profile": "render",
      authorization: `Bearer ${jwt}`,
      ...(init.body !== undefined ? { "content-type": "application/json" } : {}),
      ...(init.prefer ? { prefer: init.prefer } : {}),
    },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const text = await r.text();
  let body: unknown = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  return { status: r.status, body };
}

/** Published-spec count via Data API (anon RLS view). Honest health signal:
 *  proves Data API + Auth + RLS wiring on this branch, reads no drafts. */
export async function dataApiHealth(fetchFn: FetchFn = fetch): Promise<{ configured: boolean; ok: boolean; detail: string; publishedSpecs?: number }> {
  const cfg = dataApiConfig();
  if (!cfg.ok) return { configured: false, ok: false, detail: cfg.reason };
  try {
    const jwt = await anonymousToken(cfg, fetchFn);
    const { status, body } = await dataApiRequest(cfg, jwt, "specs?select=slug&current_published_version=not.is.null", {}, fetchFn);
    if (status !== 200 || !Array.isArray(body))
      return { configured: true, ok: false, detail: `Data API specs read failed (${status})` };
    return { configured: true, ok: true, detail: "Data API anon read ok", publishedSpecs: body.length };
  } catch (e) {
    return { configured: true, ok: false, detail: e instanceof Error ? e.message : "Data API unreachable" };
  }
}
