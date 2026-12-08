import { readFileSync } from 'node:fs';
import { critiqueBlockers } from '../lib/flagship-round-gate.mjs';

const file=process.argv[2];
if (!file) { console.error('Usage: node scripts/eval-flagship.mjs <browser-review.json> [--release]'); process.exit(2); }
const gate=process.argv.includes('--release');
const begin=Number(process.argv.find(x=>x.startsWith('--from='))?.slice(7)??1);
const review=JSON.parse(readFileSync(file,'utf8'));
const axes=['firstImpression','brand','conversion','motionAndAccess','speed'];
const sha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
const problems=[];
if (!sha(review.sha)||!review.preview||!review.baseline) problems.push('Exact SHA, preview and baseline are required.');
if (!Array.isArray(review.passes)) problems.push('passes must be an array.');
const accepted=[], critiquePending=[];
const ledger=readFileSync(new URL('../docs/flagship-regressions.md',import.meta.url),'utf8');
const knownRegressions=new Set([...ledger.matchAll(/^\| (F-\d+) \|/gm)].map(match=>match[1]));
if(!Number.isSafeInteger(begin)||begin<1) problems.push('Invalid starting round.');
for (const p of review.passes??[]) {
  if (!Number.isInteger(p.id)||p.id<begin||p.id>=begin+10) problems.push('Invalid pass ID.');
  if (!['fail','blocked','pass'].includes(p.outcome)) problems.push('Pass '+p.id+' needs an outcome.');
  if (!p.evidence?.trim()) problems.push('Pass '+p.id+' has no evidence.');
  const missing=critiqueBlockers(p,review.sha,knownRegressions);
  if(missing.length) critiquePending.push({round:p.id,reasons:missing});
  if (p.outcome==='pass'&&!missing.length) accepted.push(p.id);
}
if (new Set((review.passes??[]).map(p=>p.id)).size!==(review.passes??[]).length) problems.push('Duplicate pass ID.');
const score=axes.reduce((n,k)=>n+(review.scores?.[k]??0),0);
if (gate) {
  if (accepted.length!==10) problems.push('Ten passing rounds with independent criticism, to-dos and exact-candidate retests are required.');
  if (!review.browser?.mobile||!review.browser?.desktop||!review.browser?.firstTwoSeconds) problems.push('Observed mobile, desktop and first two seconds are required.');
  if (!review.browser?.exactHostedCandidate) problems.push('An offline fixture cannot replace exact hosted candidate evidence.');
  if (axes.some(k=>![1,2].includes(review.scores?.[k]))||score<8||review.scores?.brand!==2||review.scores?.firstImpression!==2) problems.push('Taste and quality thresholds not met (or not scored).');
  if (!Number.isFinite(review.lab?.lcpMs)||review.lab.lcpMs>2500||!Number.isFinite(review.lab?.cls)||review.lab.cls>.1) problems.push('Measured mobile LCP/CLS hard ceilings not met or not verified.');
  if (review.lab?.networkThrottled!==true||review.lab?.cpuThrottled!==true) problems.push('Unthrottled preview measurements cannot satisfy the mobile release gate.');
  if (review.roomAudioRightsVerified!==true||review.roomAudioPlaybackVerified!==true) problems.push('Cleared real room media and hosted playback are not verified.');
  if (review.fixtureOnly||review.privateDataSent||review.liveChanged) problems.push('Unsafe or fixture-only release evidence.');
}
console.log(JSON.stringify({sha:review.sha,recorded:review.passes?.length??0,accepted:accepted.length,critiquePending,score,mode:gate?'release':'checkpoint',problems},null,2));
process.exitCode=problems.length?1:0;
