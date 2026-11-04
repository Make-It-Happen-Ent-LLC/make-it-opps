import test from 'node:test';
import assert from 'node:assert/strict';
import { businessDateKey, businessDateTimeToIso, dateForBusinessDisplay, BUSINESS_TIME_ZONE } from '../lib/business-time.ts';

for (const zone of ['UTC', 'America/Chicago', 'America/Los_Angeles', 'Asia/Tokyo']) test(`Central business times do not inherit browser/server timezone ${zone}`, () => {
  const previous = process.env.TZ;
  try {
    process.env.TZ = zone;
    assert.equal(businessDateTimeToIso('2027-09-01T12:00'), '2027-09-01T17:00:00.000Z');
    assert.equal(businessDateTimeToIso('2027-01-10T12:00'), '2027-01-10T18:00:00.000Z');
    assert.equal(businessDateTimeToIso('2027-09-01T18:00'), '2027-09-01T23:00:00.000Z');
    assert.equal(businessDateKey('2027-09-01T04:59:59Z'), '2027-08-31');
    assert.equal(businessDateKey('2027-09-01T05:00:00Z'), '2027-09-01');
    assert.equal(businessDateKey('2027-01-01T05:59:59Z'), '2026-12-31');
    assert.equal(businessDateKey('2027-01-01T06:00:00Z'), '2027-01-01');
    assert.equal(new Intl.DateTimeFormat('en-CA', { timeZone: BUSINESS_TIME_ZONE }).format(dateForBusinessDisplay('2027-09-01')), '2027-09-01');
    assert.equal(dateForBusinessDisplay('2027-09-01 17:00:00').toISOString(), '2027-09-01T17:00:00.000Z');
  } finally { if (previous === undefined) delete process.env.TZ; else process.env.TZ = previous; }
});

test('Central input rejects nonexistent and ambiguous DST times rather than shifting them', () => {
  assert.throws(() => businessDateTimeToIso('2027-03-14T02:30'), /does not exist/);
  assert.throws(() => businessDateTimeToIso('2027-11-07T01:30'), /occurs twice/);
  assert.equal(businessDateTimeToIso('2027-03-14T03:30'), '2027-03-14T08:30:00.000Z');
  assert.equal(businessDateTimeToIso('2027-11-07T02:30'), '2027-11-07T08:30:00.000Z');
  for (const value of ['2027-02-30T12:00', '2027-09-01T24:00', '2027-99-01T12:00', 'not a date']) assert.throws(() => businessDateTimeToIso(value), /valid Central Time/);
});
