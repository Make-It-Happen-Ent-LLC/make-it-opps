import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
test('the visual review and regression ledger remain part of the project', () => {
  assert.match(read('docs/FLAGSHIP-QA.md'), /Every DJ YS implementation turn/);
  assert.match(read('docs/flagship-regressions.md'), /F-001/);
  assert.match(read('docs/FLAGSHIP-QA.md'), /Field INP requires field data/);
});
test('desktop hero copy and console use transparent editorial rails', () => {
  const css = read('app/flagship-editorial.css');
  assert.match(css, /left:var\(--flagship-photo-rail\); right:0; width:auto/);
  assert.match(css, /padding:0; background:transparent; border:0/);
  assert.match(css, /cn-controls \{[^}]+background:transparent/);
});
test('booking CTA chrome cannot fall back to a colored emoji glyph', () => {
  for (const name of ['SiteHeader','StudioScene','StudioHome','StudioExperience']) {
    const code = read('app/components/' + name + '.tsx');
    assert.match(code, /flagship-cta-arrow/);
    assert.match(code, /stroke="currentColor"/);
    assert.doesNotMatch(code, /\\uFE0E/);
  }
});
