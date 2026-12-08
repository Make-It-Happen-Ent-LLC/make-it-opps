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

test('the open planner holds the scene and a user can cancel pending selection',()=>{
  const code=read('app/components/StudioScene.tsx');
  assert.match(code,/plannerOpen\|\|loading/);
  assert.match(code,/onOpenChange=\{handlePlannerOpen\}/);
  assert.match(code,/if\(loading\)\{transitionId\.current\+\+;setLoading\(false\);setHeadlineOut\(false\);\}/);
  assert.match(code,/markReady\(nextScene,nextMoment\)[\s\S]*if\(manual\)[\s\S]*setScene\(nextScene\)/);
});

test('the full-size Arena original keeps a small same-photo fallback and responsive candidate',()=>{
  const module=read('lib/flagship-arena-poster.ts');
  const bytes=Buffer.from(module.match(/base64,([^']+)/)[1],'base64');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(bytes.length<12000);
  const scene=read('app/components/StudioScene.tsx');
  assert.match(scene,/cn-opening-poster-fallback/);
  assert.match(scene,/100vw - 340px/);
  assert.match(scene,/arena-jersey.jpeg 1290w/);
  assert.doesNotMatch(scene,/onError=\{\(\)=>markReady/);
});
