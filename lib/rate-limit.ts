import { eq, lt, sql } from 'drizzle-orm';
import { getDb } from '@/db';
import { rateLimits } from '@/db/schema';

const encoder = new TextEncoder();

async function requestFingerprint(request: Request): Promise<string> {
  const forwarded = request.headers.get('cf-connecting-ip')
    ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? request.headers.get('x-real-ip')
    ?? 'unknown';
  const userAgent = request.headers.get('user-agent') ?? 'unknown';
  const material = `${process.env.RATE_LIMIT_SALT ?? 'djys-public-rate-limit'}:${forwarded}:${userAgent}`;
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(material));
  return Array.from(new Uint8Array(digest)).slice(0, 16).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function enforcePublicRateLimit(
  request: Request,
  namespace: string,
  options: { limit: number; windowMs: number },
): Promise<Response | null> {
  const windowId = Math.floor(Date.now() / options.windowMs);
  const windowStart = new Date(windowId * options.windowMs).toISOString();
  const fingerprint = await requestFingerprint(request);
  const key = `${namespace}:${fingerprint}:${windowId}`;
  const db = getDb();
  const retentionCutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  await db.delete(rateLimits).where(lt(rateLimits.windowStart, retentionCutoff));
  await db.insert(rateLimits).values({ key, windowStart, count: 1 }).onConflictDoUpdate({
    target: rateLimits.key,
    set: { count: sql`${rateLimits.count} + 1`, updatedAt: new Date().toISOString() },
  });
  const [record] = await db.select().from(rateLimits).where(eq(rateLimits.key, key)).limit(1);
  if ((record?.count ?? 1) <= options.limit) return null;
  const retryAfterSeconds = Math.max(1, Math.ceil(((windowId + 1) * options.windowMs - Date.now()) / 1000));
  return Response.json(
    { error: 'Too many requests. Wait a few minutes and try again.' },
    { status: 429, headers: { 'retry-after': String(retryAfterSeconds), 'cache-control': 'no-store' } },
  );
}
