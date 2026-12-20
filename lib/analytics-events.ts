import { z } from 'zod';
import { isPublicAnalyticsPath } from './analytics-paths.ts';

export const ANALYTICS_EVENT_NAMES = [
  'page_view',
  'booking_started',
  'booking_completed',
  'cta_clicked',
  'media_played',
] as const;

export const ANALYTICS_ROOMS = ['arena', 'wedding', 'corporate', 'live', 'private', ''] as const;

/** Maximum accepted request body. A valid event serialises to well under 300 bytes. */
export const ANALYTICS_MAX_BODY_BYTES = 512;

// Pathname only: no query string, fragment, scheme, or `//` host-like prefix. Root `/` is allowed.
export const ANALYTICS_PATH_PATTERN = /^\/(?!\/)[a-zA-Z0-9/_-]*$/;

export const analyticsEventSchema = z.object({
  name: z.enum(ANALYTICS_EVENT_NAMES),
  path: z
    .string()
    .max(200)
    .regex(ANALYTICS_PATH_PATTERN)
    .refine(isPublicAnalyticsPath, 'Restricted path'),
  room: z.enum(ANALYTICS_ROOMS).optional(),
});

export type AnalyticsEventName = (typeof ANALYTICS_EVENT_NAMES)[number];
export type AnalyticsEvent = z.infer<typeof analyticsEventSchema>;

/** Persisted shape after validation: unknown fields are stripped, so only `room` can reach data_json. */
export type AnalyticsEventRecord = {
  name: AnalyticsEventName;
  path: string;
  room: string | null;
};

/**
 * `data_json` payload for anonymous conversion rows. Only the validated `room`
 * enum (or null) is stored; `name` goes to `action` and `path` to `entity_id`.
 */
export function analyticsDataJson(event: { room?: string | null }): string {
  return JSON.stringify({ room: event.room || null });
}
