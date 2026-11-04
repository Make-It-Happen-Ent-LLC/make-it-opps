import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

test('corporate portrait width cap applies only to a single proof asset', () => {
  const css = readFileSync('app/official-videos.css', 'utf8');
  assert.doesNotMatch(css, /\.px-key-corporate-events\s+\.px-proof-grid\s*\{[^}]*max-width:\s*410px/);
  assert.match(css, /\.px-key-corporate-events\s+\.px-proof-grid:has\(>figure:only-child\)\s*\{max-width:410px\}/);
});

test('corporate experience uses the supplied Yahoo and Verizon photos with reviewable provenance', () => {
  const page = readFileSync('app/components/PublicExperiencePage.tsx', 'utf8');
  assert.match(page, /\/media\/drive\/corporate-yahoo-1280\.webp/);
  assert.match(page, /\/media\/drive\/corporate-verizon-1280\.webp/);
  const manifest = JSON.parse(readFileSync('docs/drive-assets-rc.json', 'utf8'));
  assert.equal(manifest.publicLaunchApproved, false);
  for (const asset of manifest.assets) {
    assert.equal(createHash('sha256').update(readFileSync(asset.path)).digest('hex'), asset.sha256);
    assert.match(asset.sourceUrl, /^https:\/\/drive\.google\.com\/file\/d\//);
    assert.equal(asset.rightsStatus, 'publication-review-required');
    assert.equal(asset.deliveries.length, 3);
    for (const delivery of asset.deliveries) {
      const bytes = readFileSync(delivery.path);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), delivery.sha256);
      assert.ok(bytes.length < 220000, 'each delivery variant stays below 220 KB');
    }
  }
});
