import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
const read=(file)=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
test('the rejected standalone proof chapter is not mounted on the homepage',()=>{
  const home=read('app/components/StudioHome.tsx');
  assert.doesNotMatch(home,/EditorialProof/);
  assert.ok(home.indexOf('cinema-approach') < home.indexOf('id="experiences"'));
  assert.match(home,/StudioScene/);
  assert.match(home,/Check your date/);
  assert.match(read('docs/flagship-regressions.md'),/F-016/);
});
