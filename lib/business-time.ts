export const BUSINESS_TIME_ZONE = 'America/Chicago';

const zonedParts = new Intl.DateTimeFormat('en-US', {
  timeZone: BUSINESS_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});
const pad = (value: string) => value.padStart(2, '0');

function localTimestamp(date: Date): string {
  const parts = Object.fromEntries(zonedParts.formatToParts(date).map(({ type, value }) => [type, value]));
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}T${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}`;
}

/** Date-only business fields stay calendar dates; SQLite timestamps are UTC. */
export function dateForBusinessDisplay(value: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(`${value}T12:00:00Z`);
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)) return new Date(`${value.replace(' ', 'T')}Z`);
  return new Date(value);
}

export function businessDateKey(value: Date | string): string {
  return localTimestamp(typeof value === 'string' ? dateForBusinessDisplay(value) : value).slice(0, 10);
}

/** Convert an explicitly Central-Time wall clock without choosing a DST ambiguity. */
export function businessDateTimeToIso(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(value)) throw new Error('Enter a valid Central Time date and time.');
  const local = value.length === 16 ? `${value}:00` : value;
  const nominal = new Date(`${local}Z`);
  if (!Number.isFinite(nominal.getTime()) || nominal.toISOString().slice(0, 19) !== local) throw new Error('Enter a valid Central Time date and time.');
  // Sample both sides of a possible offset transition, then round-trip every
  // candidate. A spring gap has no match; a repeated fall hour has two matches.
  const offsets = new Set([-36, 0, 36].map((hours) => {
    const probe = new Date(nominal.getTime() + hours * 60 * 60 * 1000);
    return new Date(`${localTimestamp(probe)}Z`).getTime() - probe.getTime();
  }));
  const candidates = [...offsets].map((offset) => new Date(nominal.getTime() - offset)).filter((candidate) => localTimestamp(candidate) === local);
  if (candidates.length === 0) throw new Error('That Central Time does not exist because the clocks move forward. Choose another time.');
  if (candidates.length !== 1) throw new Error('That Central Time occurs twice when the clocks move back. Choose a time outside the repeated hour.');
  return candidates[0].toISOString();
}
