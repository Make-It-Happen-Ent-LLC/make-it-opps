import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const component = name => readFileSync(new URL('../app/components/'+name+'.tsx', import.meta.url),'utf8');
test('the proof strip leads with an answer and attributed moments, not a roster', () => {
  const source = component('EditorialProof');
  assert.match(source, /<h2 id="flagship-credits">How does Jordan read a room\?<\/h2>\s*<p>At a Wild game/);
  assert.equal((source.match(/<blockquote cite=\{reviews\}>/g)??[]).length,2);
  assert.match(source, /Devin C\. · Wedding reception in Hillman, Minnesota/);
  assert.match(source, /Leila K\. · Minnesota Opera gala, Minneapolis/);
  assert.match(source, /<a href=\{interview\}>Read Jordan’s interview/);
  assert.ok(source.indexOf('flagship-proof-grid') < source.indexOf('Selected career credits'));
  assert.match(source, /historical appearances do not imply endorsement/);
});
test('principal guarantee states who performs and avoids unconfirmed promises', () => {
  const source = component('PrincipalGuarantee');
  assert.match(source, /You get Jordan Townsend\./);
  assert.match(source, /he mixes live and handles the microphone himself/);
  assert.match(source, /Jordan reviews availability personally\. No deposit required to inquire\./);
  assert.doesNotMatch(source, /24.hour|roster lottery|random subcontractor|you know who/i);
});
