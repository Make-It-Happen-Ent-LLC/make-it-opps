import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dateInCentralTime, destinationBooking, isRequestDate, monthDates, moveMonth } from '../lib/destination-booking.ts';

test('four unique destinations route to pre-existing canonical event types and capture different intent', () => {
 assert.deepEqual(Object.values(destinationBooking).map(x=>x.eventType), ['Corporate event','Wedding','Sports / Arena','Artist / Live Performance']);
 for (const key of ['title','dateLabel','intentLabel','venueLabel','detailsLabel','dateStepTitle','contactsTitle']) assert.equal(new Set(Object.values(destinationBooking).map(p=>p[key])).size,4,key);
});
test('Central calendar does not change dates at UTC midnight and handles DST',()=>{
 assert.equal(dateInCentralTime(new Date('2026-01-01T02:10:00Z')),'2025-12-31');
 assert.equal(dateInCentralTime(new Date('2026-07-01T05:10:00Z')),'2026-07-01');
});
test('month layout handles leap years, Sunday start, and date navigation',()=>{
 assert.equal(monthDates('2028-02').days.at(-1),'2028-02-29');
 assert.equal(monthDates('2027-02').days.length,28);
 assert.equal(monthDates('2026-11').leading,0);
 assert.equal(moveMonth('2026-12',1),'2027-01');
 assert.equal(moveMonth('2026-01',-1),'2025-12');
 assert.throws(()=>monthDates('2026-13'), RangeError);
});
test('only real, non-past dates inside the displayed horizon can advance',()=>{
 for (const invalid of ['', '2026-02-29','2026-11-31','2026-11-27','2030-01-01','01/01/2027']) assert.equal(isRequestDate(invalid,'2026-11-28','2029-11'),false,invalid);
 assert.equal(isRequestDate('2026-11-28','2026-11-28','2029-11'),true);
 assert.equal(isRequestDate('2028-02-29','2026-11-28','2029-11'),true);
});
test('flow clearly requests a date and hands off to the existing inquiry, with no direct picker network call',()=>{
 const local = path => readFileSync(new URL(path,import.meta.url),'utf8');
 const picker=local('../app/components/DestinationBooking.tsx');
 const inquiry=local('../app/components/AvailabilityForm.tsx');
 assert.match(picker,/does not show availability or hold a date/);
 assert.match(picker,/My date is flexible/);
 assert.match(picker,/Change date or format/);
 assert.match(picker,/hidden=\{editing\}/);
 assert.match(picker,/initialEventType=\{profile\.eventType\}/);
 assert.doesNotMatch(picker,/\bfetch\s*\(/);
 assert.match(inquiry,/name="eventDate" value=\{destination\.date\} readOnly/);
 assert.match(inquiry,/Selected format: \$\{destination\.format\}/);
 assert.match(inquiry,/name="consent" required/);
 assert.match(inquiry,/fetch\('\/api\/inquiries'/);
 assert.match(inquiry,/submissionKeyRef\.current \?\?=/);
});
