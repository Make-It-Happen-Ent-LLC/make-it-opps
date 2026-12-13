import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const header = readFileSync('app/components/SiteHeader.tsx', 'utf8');

test('all public routes use one shared navigation rather than a legacy booking header', () => {
  assert.equal((header.match(/return <header/g) ?? []).length, 1);
  assert.doesNotMatch(header, /className="site-header"/);
  assert.match(header, /Music/);
  assert.match(header, /About/);
  assert.match(header, /aria-label="Primary"/);
});

test('each public destination exposes its current-page state and booking preserves event context', () => {
  for (const route of ['/sports', '/weddings', '/corporate-events', '/music', '/about', '/booking']) {
    assert.ok(header.includes(`current('${route}')`), `missing current-page state for ${route}`);
  }
  assert.match(header, /\/booking\?event=\$\{room==='arena'\?'sports':room\}/);
  assert.ok(header.includes("'corporate'"), 'corporate room maps to its booking context');
  assert.ok(header.includes("'wedding'"), 'wedding room maps to its booking context');
});
