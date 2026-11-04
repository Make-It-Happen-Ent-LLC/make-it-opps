import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { djYsPages } from '../lib/djys-pages.ts';
import { bookingEventType } from '../lib/booking-context.ts';
import { canonicalPath, canonicalPublicPaths, metadataForPage, serviceGraph } from '../lib/public-seo.ts';

test('private-party buyer route is dedicated and leads to a preselected private inquiry', () => {
  const page = djYsPages['private-parties'];
  assert.ok(page, 'the private-party route must exist');
  assert.equal(page.ctaHref, '/booking?event=private');
  assert.match(page.headline, /Bring your people together/i);
  assert.equal(bookingEventType('private'), 'Private event');
  assert.equal(bookingEventType('private-parties'), 'Private event');
});

test('prom buyer route is distinct from private and has an explicit school-dance choice', () => {
  const page = djYsPages.proms;
  assert.ok(page, 'the prom route must exist');
  assert.equal(page.ctaHref, '/booking?event=prom');
  assert.match(page.headline, /Give prom a night worth remembering/i);
  assert.equal(bookingEventType('prom'), 'Prom / School dance');
  assert.equal(bookingEventType('school'), 'Prom / School dance');
  assert.notEqual(bookingEventType('prom'), bookingEventType('private'));
});

test('public booking aliases fail closed for unknown or array values', () => {
  assert.equal(bookingEventType('wedding'), 'Wedding');
  assert.equal(bookingEventType('corporate'), 'Corporate event');
  assert.equal(bookingEventType('unknown'), '');
  assert.equal(bookingEventType(['private', 'prom']), '');
});

test('prom and private-party inquiry values are present in UI and signed server validation', () => {
  const form = readFileSync(new URL('../app/components/AvailabilityForm.tsx', import.meta.url), 'utf8');
  const route = readFileSync(new URL('../app/api/inquiries/route.ts', import.meta.url), 'utf8');
  assert.match(form, /'Prom \/ School dance'/);
  assert.match(form, /'Private event'/);
  assert.match(route, /'Prom \/ School dance'/);
  assert.match(route, /'Private event'/);
});

test('both buyer pages have canonical, indexable SEO and no generic booking mismatch', () => {
  for (const key of ['private-parties', 'proms']) {
    assert.ok(canonicalPublicPaths.includes('/' + key));
    assert.equal(canonicalPath(key), '/' + key);
    const metadata = metadataForPage(key, djYsPages[key]);
    assert.equal(metadata.alternates.canonical, '/' + key);
    assert.match(metadata.title.absolute, /DJ/i);
    assert.match(metadata.description, /event|prom|private|school|celebration/i);
    assert.notDeepEqual(metadata.robots, { index: false, follow: false });
    assert.equal(serviceGraph(key)['@type'], 'Service');
  }
});
