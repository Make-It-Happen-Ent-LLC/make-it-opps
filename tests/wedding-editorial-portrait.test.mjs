import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url));
const sha256 = (path) => createHash('sha256').update(read(path)).digest('hex');

test('wedding hero uses cropped owner stills and keeps Adobe smile off the page', () => {
  const desktop = 'media/weddings/owner/first-dance-brick-1280.webp';
  const mobile = 'media/weddings/owner/first-dance-dip-1280.webp';
  const reception = 'media/weddings/owner/dancefloor-disco-1280.webp';
  const page = read('app/components/WeddingExperience.tsx').toString();
  const css = read('app/wedding-northlight.css').toString();
  assert.ok(page.includes('src="/' + desktop + '"'));
  assert.ok(page.includes(mobile));
  assert.ok(page.includes(reception));
  assert.ok(page.includes('max-width: 760px'));
  assert.match(page, /fill[\s\S]*(priority|preload)[\s\S]*unoptimized[\s\S]*sizes=/);
  assert.match(page, /nl-wedding-hero-stage|nl-wedding-hero-plate|WeddingHeroAtmosphere/);
  assert.match(page, /Make It Happen/);
  assert.doesNotMatch(page, /nl-wedding-jordan-chip/);
  assert.doesNotMatch(css, /nl-wedding-jordan-chip/);
  const atmosphere = read('app/components/WeddingHeroAtmosphere.tsx').toString();
  assert.match(atmosphere, /IntersectionObserver/);
  assert.match(atmosphere, /saveData/);
  assert.match(atmosphere, /prefers-reduced-motion/);
  assert.match(css, /\.nl-wedding-hero-plate-frame picture \{/);
  assert.match(css, /\.nl-wedding-hero-plate-frame img \{[\s\S]*transform:\s*scale/);
  assert.doesNotMatch(css, /\.nl-wedding-hero-plate-frame picture,\s*\n\s*\.nl-wedding-hero-plate-frame img \{[\s\S]*transform:\s*scale/);
  assert.doesNotMatch(page, /wedding-dj-smile-adobe-portrait|wedding-dj-smile-1280|generated-wedding|owner-drop-2026-12-07/);
  assert.equal(sha256('public/' + desktop), '2ebe014b67e311b3e0deef35cd048036ad866fd44a33d3d2752cbf6787d99b18');
  assert.equal(sha256('public/' + mobile), 'd346da16b0da0628f745d1dfafdc23497886e0bbd551143958442f273326fee5');
  assert.equal(sha256('public/' + reception), '434ae331ddbf28cad8fed770916d1c4abb3aa9890aafc585c52fe020b351d7dc');
});
