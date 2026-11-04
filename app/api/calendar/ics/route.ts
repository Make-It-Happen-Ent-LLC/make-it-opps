import { asc } from 'drizzle-orm';
import { hasStaffCapability } from '@/lib/authorization';
import { getAdminUser } from '@/lib/admin-auth';
import { getDb } from '@/db';
import { events } from '@/db/schema';
import { getNeonDb } from '@/db/neon';
import { events as neonEvents } from '@/db/neon-schema';

const escapeIcs = (value: string) => value.replaceAll('\\', '\\\\').replaceAll(';', '\\;').replaceAll(',', '\\,').replaceAll('\n', '\\n');
const asIcsDate = (value: string) => new Date(value).toISOString().replaceAll('-', '').replaceAll(':', '').replace('.000', '');

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get('token');
  const configuredToken = process.env.CALENDAR_FEED_TOKEN;
  const admin = await getAdminUser();
  const tokenAllowed = Boolean(configuredToken && token === configuredToken);
  const staffAllowed = Boolean(admin && (hasStaffCapability(admin.role, 'snapshot.sales') || hasStaffCapability(admin.role, 'snapshot.operations')));
  if (!tokenAllowed && !staffAllowed) return new Response('Calendar feed authorization required.', { status: admin ? 403 : 401 });

  try {
    const rows = process.env.DATABASE_URL
      ? await getNeonDb().select().from(neonEvents).orderBy(asc(neonEvents.startAt)).limit(1000)
      : await getDb().select().from(events).orderBy(asc(events.startAt)).limit(1000);
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//DJ YS//Operating System//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:DJ YS Master Calendar',
      'X-WR-TIMEZONE:America/Chicago',
      ...rows.flatMap((event) => [
        'BEGIN:VEVENT',
        `UID:djys-event-${event.id}@djys`,
        `DTSTAMP:${asIcsDate(event.updatedAt)}`,
        `DTSTART:${asIcsDate(event.startAt)}`,
        `DTEND:${asIcsDate(event.endAt)}`,
        `SUMMARY:${escapeIcs(event.title)}`,
        event.location ? `LOCATION:${escapeIcs(event.location)}` : '',
        event.notes ? `DESCRIPTION:${escapeIcs(event.notes)}` : '',
        `STATUS:${event.status === 'confirmed' ? 'CONFIRMED' : event.status === 'canceled' ? 'CANCELLED' : 'TENTATIVE'}`,
        'END:VEVENT',
      ].filter(Boolean)),
      'END:VCALENDAR',
    ];
    return new Response(lines.join('\r\n'), { headers: { 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': 'inline; filename="djys-calendar.ics"', 'cache-control': 'no-store' } });
  } catch (error) {
    console.error('Calendar feed unavailable', error);
    return new Response('Calendar unavailable. Please try again.', { status: 500 });
  }
}
