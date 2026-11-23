import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = path => readFileSync(path,'utf8');

test('direct corporate and booking aliases redirect to canonical routes',()=>{
  const config=read('next.config.ts');
  assert.match(config,/source:\s*['"]\/corporate['"][\s\S]*?destination:\s*['"]\/corporate-events['"]/);
  assert.match(config,/source:\s*['"]\/book['"][\s\S]*?destination:\s*['"]\/booking['"]/);
});

test('corporate mobile hero shows event photography before concise copy',()=>{
  const css=read('app/visual-qa-release.css');
  assert.match(css,/px-key-corporate-events \.px-hero-media[^{]*\{[^}]*position:\s*relative/);
  assert.match(css,/px-key-corporate-events \.px-hero-media[^{]*\{[^}]*opacity:\s*1/);
  assert.match(css,/px-key-corporate-events \.px-hero-copy h1[^{]*\{[^}]*font-size:\s*clamp/);
  assert.match(read('app/layout.tsx'),/import '\.\/visual-qa-release\.css'/);
});

test('corporate proof photography precedes the editorial manifesto',()=>{
  const jsx=read('app/components/PublicExperiencePage.tsx');
  const proof=jsx.indexOf("routeKey==='corporate-events'&&art.visuals.length>0&&<div data-media-slot");
  const manifesto=jsx.indexOf('<section className="px-manifesto">');
  assert.ok(proof>0 && proof<manifesto, 'corporate proof should be near the start of the page');
});
