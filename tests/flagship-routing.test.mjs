import test from 'node:test';
import assert from 'node:assert/strict';
import { bookingHref, rooms, roomForPath } from '../lib/flagship-routing.ts';
import { bookingEventType } from '../lib/booking-context.ts';

test('every flagship intent links to a recognized, deterministic booking preset', () => {
  const types = ['Sports / Arena', 'Wedding', 'Artist / Live Performance', 'Corporate event', 'Private event', 'Press / Media'];
  assert.deepEqual(rooms.map(room => bookingEventType(new URL(bookingHref(room), 'https://example.invalid').searchParams.get('event'))), types);
  assert.equal(bookingHref(), '/booking');
});
test('canonical, deep and legacy paths keep their booking intent', () => {
  assert.equal(roomForPath('/weddings/planning-process'), 'wedding');
  assert.equal(roomForPath('/live-music'), roomForPath('/live'));
  assert.equal(roomForPath('/press'), 'press');
  assert.equal(roomForPath('/corporate-events-other'), undefined);
  assert.equal(bookingEventType('constructor'), '');
  assert.equal(bookingEventType(['press', 'live']), '');
});
