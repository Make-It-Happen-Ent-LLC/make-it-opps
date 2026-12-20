import {
  ANALYTICS_MAX_BODY_BYTES,
  analyticsEventSchema,
  type AnalyticsEventRecord,
} from './analytics-events.ts';

export const ANALYTICS_RESPONSE_HEADERS = { 'cache-control': 'no-store' } as const;

export type AnalyticsHandlerDeps = {
  /** Returns a 429 Response when the caller exceeded the window, or null when allowed. */
  rateLimit: (request: Request) => Promise<Response | null>;
  /** Persists the validated event into audit_events (Neon or D1). May throw when storage is unreachable. */
  persist: (event: AnalyticsEventRecord) => Promise<void>;
  logError?: (context: string, error: unknown) => void;
};

const json = (body: unknown, status: number, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { ...ANALYTICS_RESPONSE_HEADERS, ...headers } });

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // Non-browser client (curl/server-side); no CSRF surface.
  const allowed = new Set<string>();
  try {
    allowed.add(new URL(request.url).origin);
  } catch {
    /* Unparseable request URL: fall through to PUBLIC_SITE_URL only. */
  }
  const site = process.env.PUBLIC_SITE_URL;
  if (site) {
    try {
      allowed.add(new URL(site).origin);
    } catch {
      /* Ignore malformed env value. */
    }
  }
  return allowed.has(origin);
}

async function readBodyWithLimit(
  request: Request,
  maxBytes: number,
): Promise<{ ok: true; text: string } | { ok: false; status: 400 | 413 }> {
  const reader = request.body?.getReader();
  if (!reader) return { ok: true, text: '' };
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      total += part.value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return { ok: false, status: 413 };
      }
      chunks.push(part.value);
    }
  } catch {
    return { ok: false, status: 400 };
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, text: new TextDecoder().decode(merged) };
}

/**
 * Contract for `POST /api/analytics`:
 * - 201 `{ok:true}` — event persisted in audit_events.
 * - 202 `{ok:false,recorded:false}` — accepted, best-effort telemetry dropped because storage or
 *   the rate limiter was unavailable. Never a 5xx: anonymous telemetry must not produce browser
 *   console errors, and the explicit `recorded:false` keeps the response honest.
 * - 400 `{error:'Invalid event'}` — schema/path/JSON failure.
 * - 403 `{error:'Cross-origin requests are not allowed'}` — browser Origin mismatch.
 * - 413 `{error:'Event payload too large'}` — body exceeds ANALYTICS_MAX_BODY_BYTES.
 * - 415 `{error:'Expected application/json'}` — non-JSON content type (also blocks simple cross-origin POSTs).
 * - 429 `{error:...}` + `retry-after` — per-IP/UA rate limit exceeded (100 events / 10 minutes); event not persisted.
 */
export async function handleAnalyticsRequest(
  request: Request,
  deps: AnalyticsHandlerDeps,
): Promise<Response> {
  const logError =
    deps.logError ?? ((context: string, error: unknown) => console.error(`[analytics] ${context}`, error));

  if (!isSameOrigin(request)) return json({ error: 'Cross-origin requests are not allowed' }, 403);

  const contentType = request.headers.get('content-type') ?? '';
  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    return json({ error: 'Expected application/json' }, 415);
  }

  const body = await readBodyWithLimit(request, ANALYTICS_MAX_BODY_BYTES);
  if (!body.ok) {
    return body.status === 413
      ? json({ error: 'Event payload too large' }, 413)
      : json({ error: 'Invalid event' }, 400);
  }

  let raw: unknown;
  try {
    raw = JSON.parse(body.text);
  } catch {
    return json({ error: 'Invalid event' }, 400);
  }
  const parsed = analyticsEventSchema.safeParse(raw);
  if (!parsed.success) return json({ error: 'Invalid event' }, 400);

  const event: AnalyticsEventRecord = {
    name: parsed.data.name,
    path: parsed.data.path,
    room: parsed.data.room || null,
  };

  try {
    const limited = await deps.rateLimit(request);
    if (limited) return limited;
  } catch (error) {
    logError(`rate limiter unavailable for ${event.name}`, error);
    return json({ ok: false, recorded: false }, 202);
  }

  try {
    await deps.persist(event);
  } catch (error) {
    logError(`storage unavailable for ${event.name}`, error);
    return json({ ok: false, recorded: false }, 202);
  }

  return json({ ok: true }, 201);
}
