import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
const source = readFileSync(new URL('../app/components/RoomEnergy.tsx', import.meta.url), 'utf8');
const css = readFileSync(new URL('../app/components/room-energy.css', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  reportDiagnostics: true,
});
const harness = { exports: {} };
runInNewContext(compiled.outputText, {
  exports: harness.exports,
  require(id) {
    if (id === './PrincipalGuarantee') return { PrincipalGuarantee: () => null };
    if (id === './room-energy.css') return {};
    return require(id);
  },
});
const { RoomEnergy } = harness.exports;
const render = kind => renderToStaticMarkup(createElement(RoomEnergy,{ kind }));
const attr = (fragment, name) => new RegExp('(?:^| )' + name + '="([^"]+)"').exec(fragment)?.[1];

test('renders one selected phase and aligns every tab with its unique SSR panel', () => {
  assert.equal(compiled.diagnostics.length, 0);
  const html = render('wedding');
  const tabs = [...html.matchAll(/<button([^>]* role="tab"[^>]*)>/g)].map(match=>match[1]);
  const panels = [...html.matchAll(/<div([^>]* role="tabpanel"[^>]*)>/g)].map(match=>match[1]);
  assert.equal(tabs.length,4);
  assert.equal(panels.length,4);
  assert.deepEqual(tabs.map(tab=>attr(tab,'tabindex').toString()),['0','-1','-1','-1']);
  assert.deepEqual(tabs.map(tab=>attr(tab,'aria-selected')),['true','false','false','false']);
  assert.deepEqual(tabs.map(tab=>attr(tab,'aria-controls')),panels.map(panel=>attr(panel,'id')));
  assert.deepEqual(tabs.map(tab=>attr(tab,'id')),panels.map(panel=>attr(panel,'aria-labelledby')));
  assert.equal(panels.filter(panel=>panel.includes(' hidden=""')).length,3);
  assert.match(html,/How does DJ YS structure a wedding reception\?/);
  assert.match(render('corporate'),/How does DJ YS pace a corporate program and reception\?/);
});
test('shows measured planning ranges only where brief provides numbers', () => {
  const html = render('corporate');
  for(const value of ['68–72 dB','64–70 dB','90–94 dB','92–108 BPM','88–104 BPM','100–128 BPM']) assert.ok(html.includes(value),value);
  assert.match(html,/Cue precision<\/dt><dd>Timed to the program/);
  assert.match(html,/examples, not specifications or guarantees/);
  assert.doesNotMatch(html,/<audio|Preview 10s|Preview 15s/);
});
test('four-phase design respects reduced motion and minimum target width', () => {
  assert.match(css,/min-width:\s*44px/);
  assert.match(css,/@media \(prefers-reduced-motion: reduce\)\s*{\s*\.room-energy-panel\s*{\s*animation:\s*none/);
  assert.doesNotMatch(css,/gradient\(/);
});

test('names real service-specific moments instead of reusing wedding copy on corporate', () => {
  const wedding = render('wedding');
  const corporate = render('corporate');
  assert.match(wedding,/first dance follow the planner/);
  assert.match(corporate,/Speaker walk-ons, award presentations/);
  assert.doesNotMatch(corporate,/first dance/i);
  assert.doesNotMatch(wedding,/award presentations/i);
});
test('mobile puts the response directly below the tabs, with chart as secondary evidence', () => {
  const html = render('wedding');
  assert.ok(html.indexOf('role="tabpanel"')<html.indexOf('<figure class="room-energy-graph">'));
  assert.match(css,/grid-template-areas:\s*'tabs' 'active' 'graph'/);
  assert.match(css,/grid-template-areas:\s*'tabs tabs' 'graph active'/);
});

test('plots only the three documented illustrative ranges; cue-only is outside the dB scale', () => {
  const html = render('wedding');
  const plot = html.match(/<svg[^>]*>[\s\S]*?<\/svg>/)?.[0] ?? '';
  assert.equal([...plot.matchAll(/class="room-energy-range"/g)].length, 3);
  assert.match(plot, /<text class="room-energy-cue"[^>]* y="182"[^>]*>Cue only<\/text>/);
  assert.doesNotMatch(plot, /room-energy-guide/);
});
