import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const digest = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');

test('arena and TCL films preserve the exact supplied originals', () => {
  assert.equal(digest('public/media/highlights/djys-arena-promo.mp4'), '1204bd5c3a29929fc449e410394460e11e416aa416dd05fa4da1bac87645b436');
  assert.equal(digest('public/media/highlights/djys-tcl-activation.mp4'), 'c9e4fbaa089d333f8664829e80467a4e8e0080391503e83bc3453d1255acb529');
});

test('highlights are limited to sports and corporate routes and do not autoplay', () => {
  const page = readFileSync('app/components/PublicExperiencePage.tsx', 'utf8');
  const component = readFileSync('app/components/PerformanceHighlight.tsx', 'utf8');
  assert.match(page, /routeKey === 'sports' \|\| routeKey === 'corporate-events'\) && <PerformanceHighlight route=\{routeKey\}/);
  assert.match(component, /<video controls playsInline preload="none"/);
  assert.doesNotMatch(component, /autoPlay/);
  assert.match(page, /heroVideo:'\/media\/arena-hero-original-1080.mp4'/);
});
