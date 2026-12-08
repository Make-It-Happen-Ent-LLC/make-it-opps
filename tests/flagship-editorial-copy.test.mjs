import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const component = name => readFileSync(new URL('../app/components/'+name+'.tsx', import.meta.url),'utf8');
test('the proof feature leads with a real cue and photograph, not a résumé grid', () => {
  const source = component('EditorialProof');
  assert.match(source, /<h2 id="flagship-credits">When the<br\/>\{' '\}Wild score\.<\/h2>/);
  assert.match(source, /Jordan puts on <em>“Shout”<\/em> by the Isley Brothers/);
  assert.match(source, /src="\/media\/dj-ys-wild-on-ice.jpeg"[\s\S]*?fetchPriority="low"/);
  assert.equal((source.match(/<blockquote cite=\{reviews\}>/g)??[]).length,2);
  assert.match(source, /Devin C\. · Wedding reception, Hillman/);
  assert.match(source, /Leila K\. · Minnesota Opera gala/);
  assert.match(source, /href=\{interview\}>Read Jordan’s arena interview/);
  assert.match(source, /<details className="dj-proof-credits">\s*<summary>Selected career credits/);
  assert.ok(source.indexOf('dj-proof-feature') < source.indexOf('dj-proof-witnesses') && source.indexOf('dj-proof-witnesses') < source.indexOf('Selected career credits'));
  assert.match(source, /historical appearances do not imply endorsement/);
});
test('principal guarantee states who performs and avoids unconfirmed promises', () => {
  const source = component('PrincipalGuarantee');
  assert.match(source, /You get Jordan Townsend\./);
  assert.match(source, /he mixes live and handles the microphone himself/);
  assert.match(source, /Jordan reviews availability personally\. No deposit required to inquire\./);
  assert.doesNotMatch(source, /24.hour|roster lottery|random subcontractor|you know who/i);
});
