import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { documentedCareer } from '../lib/djys-about-sources.ts';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
test('canonical about page presents sourced career notes with booking paths', () => {
 const route = read('app/components/destinations/about/content.tsx');
 const page = read('app/components/IdentityPages.tsx');
 assert.match(route, /IdentityRoute page="about"/);
 assert.match(page, /documentedCareer\.map/);
 assert.match(page, /moment\.sources\.map/);
 assert.match(page, /dateTime=\{moment\.date\}/);
 for (const path of ['/sports', '/live', '/make-it-happen']) assert.ok(page.includes(`href="${path}"`));
 assert.ok(documentedCareer.length >= 3);
 for (const moment of documentedCareer) {
  assert.ok(moment.date && moment.title && moment.sources.length);
  assert.ok(moment.sources.every(source => source.href.startsWith('https://')));
 }
 assert.doesNotMatch(page, /exclusive DJ|first tour DJ/i);
});
