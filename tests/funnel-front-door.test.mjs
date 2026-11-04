import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('funnel front door stays opt-in for Vercel Preview', () => {
  const page = read('app/page.tsx');
  assert.match(page, /isFunnelFrontDoorEnabled/);
  assert.match(page, /FunnelFrontDoor/);
  assert.match(page, /MIHReferenceHome/);
  const gate = read('lib/funnel-front-door.ts');
  assert.match(gate, /VERCEL_ENV.*preview/);
  assert.match(gate, /DJYS_FUNNEL_FRONT_DOOR_ENABLED/);
});

test('funnel keeps the existing inquiry submission path and form validation', () => {
  const funnel = read('app/components/FunnelFrontDoor.tsx');
  const form = read('app/components/AvailabilityForm.tsx');
  assert.match(funnel, /AvailabilityForm/);
  assert.match(funnel, /presentation="continuous"/);
  assert.match(form, /fetch\('\/api\/inquiries'/);
  assert.match(form, /consent/);
  assert.match(form, /sourcePage: window.location.pathname/);
  assert.doesNotMatch(funnel, /fetch\(|DATABASE_URL|RETELL_API_KEY/);
});

test('funnel has high-visibility wedding and corporate paths and a back-link to full site', () => {
  const funnel = read('app/components/FunnelFrontDoor.tsx');
  assert.match(funnel, /href="\/weddings"/);
  assert.match(funnel, /href="\/corporate-events"/);
  assert.match(funnel, /href="\/site"/);
  assert.match(funnel, /funnel-agent/);
  assert.match(funnel, /funnel-booking/);
});

test('separate site route preserves the original MIH homepage', () => {
  const site = read('app/site/page.tsx');
  assert.match(site, /MIHReferenceHome/);
  assert.match(site, /EveLauncher/);
  const events = read('app/events/page.tsx');
  assert.match(events, /FunnelFrontDoor/);
});

test('public funnel never sends visitors to the Clerk staff-only Retell preview', () => {
  const funnel = read('app/components/FunnelFrontDoor.tsx');
  const home = read('app/page.tsx');
  const events = read('app/events/page.tsx');
  assert.doesNotMatch(funnel, /href=["']\/retell-preview["']/);
  assert.match(funnel, /href="#start-inquiry"/);
  assert.doesNotMatch(home + events, /conciergePreview=/);
});
