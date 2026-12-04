import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=(p)=>fs.readFileSync(p,'utf8');
test('one compact sourced timeline follows real booking paths without expanding affiliation claims',()=>{
 const home=read('app/components/MIHReferenceHome.tsx');
 const t=read('app/components/DjysCareerTimeline.tsx');
 assert.ok(home.indexOf('id="rooms"')<home.indexOf('<DjysCareerTimeline'));
 assert.equal((home.match(/<DjysCareerTimeline/g)||[]).length,1);
 assert.equal((t.match(/source: 'https:/g)||[]).length,3);
 assert.match(t,/thepwhl\.com/);assert.match(t,/dateTime/);
 assert.match(t,/Official DJ for the Minnesota Wild and Minnesota Frost/);
 assert.match(t,/Lead DJ for .*instagram.com\/1bdifferent/);
 assert.doesNotMatch(t,/exclusive|Anthony Edwards|inauguration/i);
});
