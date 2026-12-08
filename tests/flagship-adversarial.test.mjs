import assert from 'node:assert/strict';
import test from 'node:test';
import { critiqueBlockers } from '../lib/flagship-round-gate.mjs';

const sha='a'.repeat(40);
const finished={author:'builder',critique:{reviewer:'independent QA',reviewedCandidate:sha,timing:'pre-edit',brandCheck:'none-observed',
 attack:'Break the hero at 320px with 200% text and a delayed primary image.',
 evidence:'Loaded exact candidate in 320px Chromium, increased font scale and delayed original response.',
 todos:[{task:'Keep the rail visible while the main image is pending.',exitTest:'Original delayed 2s, opening image fallback still visible at 1s.',status:'done',proof:'Chromium screenshot at 1s showed the fallback; main image decoded at 2.23s.'}]}};
test('a round without an adversarial attempt cannot be counted as done',()=>{
 assert.match(critiqueBlockers({author:'builder',outcome:'pass'},sha).join(' '),/required/);
});
test('self-review and stale candidate receipts fail independently',()=>{
 assert.match(critiqueBlockers({...finished,author:' Independent QA '},sha).join(' '),/cannot be the author/);
 assert.match(critiqueBlockers(finished,'b'.repeat(40)).join(' '),/exact candidate SHA/);
});
test('the critique must turn into actions and observed retests',()=>{
 assert.match(critiqueBlockers({...finished,critique:{...finished.critique,todos:[]}},sha).join(' '),/nonempty/);
 assert.match(critiqueBlockers({...finished,critique:{...finished.critique,todos:[{task:'Fix crop',exitTest:'Check 320px',status:'open'}]}},sha).join(' '),/open/);
 assert.match(critiqueBlockers({...finished,critique:{...finished.critique,todos:[{task:'Fix crop',exitTest:'Check 320px',status:'done'}]}},sha).join(' '),/observed retest/);
 assert.deepEqual(critiqueBlockers(finished,sha),[]);
});

test('recorded slop must trace to a recognized regression and to-do',()=>{
 const issue={id:'F-007',example:'The first photo is a dark rectangle.',prevention:'Cold-start image delay replay.'};
 const known=new Set(['F-007']);
 const reviewed={...finished,critique:{...finished.critique,brandCheck:'observed',regressions:[issue]}};
 assert.match(critiqueBlockers(reviewed,sha,known).join(' '),/round’s to-dos/);
 const linked={...reviewed,critique:{...reviewed.critique,todos:[{...finished.critique.todos[0],regressionId:'F-007'}]}};
 assert.deepEqual(critiqueBlockers(linked,sha,known),[]);
 assert.match(critiqueBlockers(linked,sha,new Set()).join(' '),/Unknown anti-pattern ID/);
});
