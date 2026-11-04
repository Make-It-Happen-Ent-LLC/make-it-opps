import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { djYsPages } from '../lib/djys-pages.ts';
const read = (name) => fs.readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
test('corporate and wedding planning calls to action preserve buyer context', () => {
  assert.equal(djYsPages['corporate-events'].ctaHref, '/booking?event=corporate');
  assert.equal(djYsPages['weddings/planning-process'].ctaHref, '/booking?event=wedding');
  assert.equal(djYsPages['weddings/planners-and-venues'].ctaHref, '/booking?event=wedding');
});
test('corporate proof has a directly attributed relevant gala source', () => {
  const source = read('app/components/MIHServicesReviews.tsx');
  assert.match(source, /MN Opera gala/);
  assert.match(source, /Leila K/);
  assert.match(source, /July 11, 2022/);
  assert.match(source, /https:\/\/www.thebash.com\/eventdj\/djyoungstar/);
});
test('planning pages provide a usable brief without guaranteeing insurance coverage', () => {
  const planner = djYsPages['weddings/planners-and-venues'];
  assert.ok(planner.sections.some(section => section.points?.includes('Load-in access, power and sound limits')));
  assert.match(planner.sections.map(section => section.body).join(' '), /requirements.*review/i);
});
test('corporate organization fields are discoverable and context reaches the form', () => {
  assert.match(read('app/components/AvailabilityForm.tsx'), /open=\{isOrganizationEvent\}/);
  assert.match(read('app/components/PublicExperiencePage.tsx'), /<AvailabilityForm initialEventType=\{initialEventType\}/);
});
