import { getD1Binding } from '@/db';
import { enforcePublicRateLimit } from '@/lib/rate-limit';
import { enforceNeonPublicRateLimit } from '@/lib/neon-public-limit';
import { getNeonDb } from '@/db/neon';
import { auditEvents } from '@/db/neon-schema';
import { analyticsDataJson } from '@/lib/analytics-events';
import { handleAnalyticsRequest } from '@/lib/analytics-endpoint';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  return handleAnalyticsRequest(request, {
    rateLimit: (req) =>
      process.env.DATABASE_URL
        ? enforceNeonPublicRateLimit(getNeonDb(), req, 'analytics', { limit: 100, windowMs: 600000 })
        : enforcePublicRateLimit(req, 'analytics', { limit: 100, windowMs: 600000 }),
    persist: async (event) => {
      // Only the validated `room` enum may enter data_json — never path, email, IP or header values.
      const dataJson = analyticsDataJson(event);
      if (process.env.DATABASE_URL) {
        await getNeonDb().insert(auditEvents).values({
          actorEmail: 'anonymous',
          action: event.name,
          entityType: 'conversion',
          entityId: event.path,
          dataJson,
        });
        return;
      }
      await getD1Binding()
        .prepare(
          "INSERT INTO audit_events(actor_email,action,entity_type,entity_id,data_json,created_at) VALUES('anonymous',?, 'conversion', ?, ?, CURRENT_TIMESTAMP)",
        )
        .bind(event.name, event.path, dataJson)
        .run();
    },
  });
}
