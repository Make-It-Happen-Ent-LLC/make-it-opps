import { enforceNeonPublicRateLimit } from '@/lib/neon-public-limit';
import { getNeonDb } from '@/db/neon';
import { conversionEvents } from '@/db/neon-schema';
import { analyticsDataJson } from '@/lib/analytics-events';
import { handleAnalyticsRequest } from '@/lib/analytics-endpoint';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  return handleAnalyticsRequest(request, {
    rateLimit: (req) => enforceNeonPublicRateLimit(getNeonDb(), req, 'analytics', { limit: 100, windowMs: 600000 }),
    persist: async (event) => {
      // Only the validated `room` enum may enter data_json — never path, email, IP or header values.
      await getNeonDb().insert(conversionEvents).values({
        name: event.name,
        path: event.path,
        dataJson: analyticsDataJson(event),
      });
    },
  });
}
