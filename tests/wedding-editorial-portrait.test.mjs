import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url));
const sha256 = (path) => createHash('sha256').update(read(path)).digest('hex');

test('wedding hero uses authentic couple-proof still and keeps Adobe smile off the page', () => {
  const hero = 'media/redesign/wedding-couple-proof-1280.webp';
  const mobile = 'media/redesign/wedding-first-dance-1280.webp';
  const page = read('app/components/WeddingExperience.tsx').toString();
  assert.ok(page.includes('src="/' + hero + '"'));
  assert.ok(page.includes(mobile));
  assert.ok(page.includes('max-width: 760px'));
  assert.match(page, /fill[\s\S]*priority[\s\S]*unoptimized[\s\S]*sizes="100vw"/);
  assert.doesNotMatch(page, /wedding-dj-smile-adobe-portrait|wedding-dj-smile-1280|generated-wedding/);
  assert.equal(sha256('public/' + hero), 'cd21fb655c442af0d92e1b4b82e5f12516e4aa11337cdb04d3ab6755d95c990f');
  assert.equal(
    sha256('public/' + mobile),
    '362153ac73089e59b9df8b2af53b38a9244a4b8ec3855ad91412f0811ee306c1',
  );
});
