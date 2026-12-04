import test from 'node:test';
import assert from 'node:assert/strict';
import { accessSync, readFileSync } from 'node:fs';
import { bookingEventType } from '../lib/booking-context.ts';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const route = read('app/[...slug]/page.tsx');
const identity = read('app/components/DjysIdentityPages.tsx');
const career = read('app/components/DjysCareerTimeline.tsx');

test('about and company route to separate editorial experiences without replacing shared site chrome', () => {
  assert.match(route, /key === 'about' \? <DjysAboutPage \/>/);
  assert.match(route, /key === 'make-it-happen' \? <DjysCompanyPage \/>/);
  assert.match(route, /<PublicExperiencePage routeKey=\{key\}/);
  for (const item of ['<SiteHeader', '<SiteFooter', 'metadataForPage', 'publicIdentityGraph']) assert.ok(route.includes(item));
  assert.equal((identity.match(/<h1 /g) || []).length, 2);
  assert.match(identity, /id="dy-identity-about">Jordan<br \/>Townsend/);
  assert.match(identity, /id="dy-identity-company">Make It<br \/>Happen/);
});

test('about preserves the published career milestones; both hero photographs exist locally', () => {
  assert.equal((identity.match(/<DjysCareerTimeline \/>/g) || []).length, 1);
  assert.match(career, /Official DJ for the Minnesota Wild and Minnesota Frost/);
  assert.match(career, /Lead DJ/);
  assert.doesNotMatch(career, /Anthony Edwards/);
  assert.match(identity, /href="\/booking">Check my date/);
  const assets = [...identity.matchAll(/src="([^"]+)" alt="/g)].map(match => match[1]);
  assert.equal(assets.length, 2);
  for (const asset of assets) accessSync(new URL('../public' + asset, import.meta.url));
});

test('the company event chooser uses only supported, distinct booking kinds and names the handoff steps', () => {
  const types = [...identity.matchAll(/href: '\/booking\?event=([a-z]+)'/g)].map(match => bookingEventType(match[1]));
  assert.deepEqual(types, ['Wedding', 'Corporate event', 'Private event']);
  assert.match(identity, /href="#mih-services"/);
  assert.match(identity, /id="mih-services"/);
  for (const item of ['Your brief', 'The run of show', 'Showtime']) assert.ok(identity.includes(item));
});
