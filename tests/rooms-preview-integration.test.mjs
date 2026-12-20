import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { roomAssistHref, roomBookingHref } from '../lib/rooms-booking.ts';
const get = p => readFile(new URL('../' + p, import.meta.url), 'utf8');
test('canonical assist links validate rooms and booking choices', () => {
 for (const [room,kind] of [['arena','sports'],['weddings','wedding'],['live','nightlife'],['corporate','corporate']]) {
  assert.equal(roomAssistHref(room), '/rooms/assist?room=' + room);
  assert.equal(roomBookingHref(kind), '/booking?event=' + kind);
 }
 assert.equal(roomAssistHref('__proto__'), '/rooms/assist');
});
test('legacy pages redirect and the canonical endpoint retains its guards', async () => {
 for (const room of ['arena','weddings','live','corporate','music','about','company','assist']) assert.match(await get('app/preview/rooms/' + room + '/page.tsx'), /permanentRedirect/);
 const endpoint = await get('app/api/rooms/decide/route.ts');
 assert.match(endpoint, /request.headers.get\('origin'\)/);
 assert.match(endpoint, /readRoomsBookingCue/);
 assert.match(endpoint, /enforceNeonPublicRateLimit/);
 assert.doesNotMatch(endpoint, /roomsPreviewEnabled/);
});
