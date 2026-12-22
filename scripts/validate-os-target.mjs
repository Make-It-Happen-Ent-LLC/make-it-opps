import {readFileSync} from 'node:fs';
const validPath=p=>typeof p==='string'&&p.length>0&&!p.startsWith('/')&&!p.includes('\\')&&!p.split('/').includes('..');
const pathPrefix=p=>p.endsWith('/**')?p.slice(0,-3):p;
const overlaps=(a,b)=>pathPrefix(a)===pathPrefix(b)||(a.endsWith('/**')&&pathPrefix(b).startsWith(pathPrefix(a)+'/'))||(b.endsWith('/**')&&pathPrefix(a).startsWith(pathPrefix(b)+'/'));
const expectedRepo='Make-It-Happen-Ent-LLC/make-it-opps';
const validIssueNum=n=>Number.isSafeInteger(n)&&n>0;
const checksOk=c=>Array.isArray(c)&&c.length>0&&c.every(x=>typeof x==='string'&&x.length>0)&&new Set(c).size===c.length;
export function validateGraph(graph) {
 const errors=[]; const byId=new Map(),numbers=new Set(),ids=new Set();
 if(!graph||!Array.isArray(graph.tasks))return {ok:false,errors:['invalid graph'],order:[]};
 if(graph.version!==1||graph.repositoryId!==1445143963||graph.repository!==expectedRepo) errors.push('wrong repository or version');
 const gate=graph.factoryGate;
 if(!gate||gate.id!=='FACTORY-00'||gate.issueNumber!==104||!validIssueNum(gate.issueId)||!checksOk(gate.checks)||!['protected-lanes','canonical-contract','native-dependencies','claim-provisioning','trusted-evidence-controller'].every(c=>gate.checks.includes(c)))errors.push('invalid factory gate');
 if(!Array.isArray(graph.forbiddenPaths)||!graph.forbiddenPaths.every(validPath))errors.push('invalid forbidden paths');
 for(const t of graph.tasks) {
  if(!t||typeof t!=='object'){errors.push('malformed task');continue}
  if(!/^OS-\d{2}$/.test(t.id)||byId.has(t.id))errors.push('invalid or duplicate task '+t.id);
  byId.set(t.id,t);
  if(!t.title||!t.acceptance||!Array.isArray(t.allowedPaths)||!t.allowedPaths.length||!t.allowedPaths.every(validPath)||!checksOk(t.checks)||!Array.isArray(t.dependsOn)||!Array.isArray(t.dependencyIssues)||new Set(t.dependsOn).size!==t.dependsOn.length)errors.push('incomplete '+t.id);
  if(!validIssueNum(t.issueNumber)||!validIssueNum(t.issueId)||numbers.has(t.issueNumber)||ids.has(t.issueId)||t.issueNumber===gate?.issueNumber||t.issueId===gate?.issueId||t.issueUrl!=='https://github.com/'+expectedRepo+'/issues/'+t.issueNumber)errors.push('invalid/duplicate issue binding '+t.id);
  numbers.add(t.issueNumber);ids.add(t.issueId);
 }
 if(!errors.length)for(const t of byId.values()){
  if(t.dependsOn.some(d=>!byId.has(d))){errors.push('unknown dependency '+t.id);continue;}
  const expected=t.dependsOn.map(d=>byId.get(d).issueNumber).sort((a,b)=>a-b);
  const actual=[...t.dependencyIssues].sort((a,b)=>a-b);
  if(JSON.stringify(expected)!==JSON.stringify(actual))errors.push('dependency issue mismatch '+t.id);
  if(t.allowedPaths.some(p=>graph.forbiddenPaths.some(f=>overlaps(p,f))))errors.push('forbidden path overlap '+t.id);
 }
 const active=new Set(),finished=new Set(),order=[],closure=new Map();
 function visit(id) {
  if(active.has(id)){errors.push('cycle '+id);return new Set()}
  if(finished.has(id))return closure.get(id);
  const t=byId.get(id);if(!t){errors.push('unknown dependency '+id);return new Set()}
  active.add(id);const all=new Set();
  for(const d of Array.isArray(t.dependsOn)?t.dependsOn:[]){all.add(d);for(const x of visit(d))all.add(x)}
  active.delete(id);finished.add(id);order.push(id);closure.set(id,all);return all;
 }
 for(const id of byId.keys())visit(id);
 if(!errors.length){const all=[...byId.values()];for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(!closure.get(a.id).has(b.id)&&!closure.get(b.id).has(a.id)&&a.allowedPaths.some(x=>b.allowedPaths.some(y=>overlaps(x,y))))errors.push('parallel path overlap '+a.id+' '+b.id);}}
 return {ok:errors.length===0,errors,order};
}
export function inspectReadiness(graph,id,verifiedReceipts,verifyReceipt) {
 const g=validateGraph(graph);if(!g.ok)return {ready:false,reason:g.errors.join('; ')};
 const byId=new Map(graph.tasks.map(t=>[t.id,t]));
 if(!byId.has(id))return {ready:false,reason:'unknown task'};
 if(typeof verifyReceipt!=='function'||!(verifiedReceipts instanceof Map))return {ready:false,reason:'trusted evidence verifier unavailable'};
 const missing=[];const seen=new Set();
 function acceptable(t,receipt) {
  return !!receipt&&receipt.repositoryId===graph.repositoryId&&receipt.taskId===t.id&&receipt.issueNumber===t.issueNumber&&/^[0-9a-f]{40}$/i.test(receipt.mergeSha??'')&&Array.isArray(receipt.checks)&&t.checks.every(c=>receipt.checks.includes(c))&&verifyReceipt(receipt,t)===true;
 }
 // A trusted controller independently verifies this receipt, including branch state,
 // actual native dependencies, and claim/provisioning operation; not just PR #105.
 if(!acceptable(graph.factoryGate,verifiedReceipts.get(graph.factoryGate.id)))missing.push(graph.factoryGate.id);
 function requireDependency(dep) {
  if(seen.has(dep))return;seen.add(dep);const t=byId.get(dep);
  for(const child of t.dependsOn)requireDependency(child);
  if(!acceptable(t,verifiedReceipts.get(dep)))missing.push(dep);
 }
 for(const dep of byId.get(id).dependsOn)requireDependency(dep);
 return {ready:missing.length===0,missing};
}
if(process.argv[1]?.endsWith('validate-os-target.mjs')){
 const g=JSON.parse(readFileSync(new URL('../OS-TARGET.json',import.meta.url),'utf8'));
 const r=validateGraph(g);console.log(JSON.stringify(r,null,2));if(!r.ok)process.exitCode=1;
}
