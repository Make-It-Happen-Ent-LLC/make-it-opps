import {readFileSync} from 'node:fs';
export function validateGraph(graph) {
 const errors=[]; const byId=new Map();
 if(!graph||!Array.isArray(graph.tasks))return {ok:false,errors:['invalid graph'],order:[]};
 if(graph.version!==1||graph.repositoryId!==1445143963) errors.push('wrong repository or version');
 for(const t of graph.tasks) {
  if(!t||typeof t!=='object'){errors.push('malformed task');continue}
  if(!/^OS-\d{2}$/.test(t.id)||byId.has(t.id)) errors.push('invalid or duplicate task '+t.id);
  byId.set(t.id,t);
  if(!t.title||!t.acceptance||!Array.isArray(t.allowedPaths)||!t.allowedPaths.length||!Array.isArray(t.checks)||!t.checks.length||new Set(t.checks).size!==t.checks.length||!Array.isArray(t.dependsOn)) errors.push('incomplete '+t.id);
 }
 const active=new Set(),finished=new Set(),order=[];
 function visit(id) {
  if(active.has(id)){errors.push('cycle '+id);return}
  if(finished.has(id))return;
  const t=byId.get(id);if(!t){errors.push('unknown dependency '+id);return}
  active.add(id);for(const d of t.dependsOn??[])visit(d);active.delete(id);finished.add(id);order.push(id);
 }
 for(const id of byId.keys())visit(id);
 return {ok:errors.length===0,errors,order};
}
export function inspectReadiness(graph,id,verifiedReceipts,verifyReceipt) {
 const g=validateGraph(graph);if(!g.ok)return {ready:false,reason:g.errors.join('; ')};
 const byId=new Map(graph.tasks.map(t=>[t.id,t]));
 if(!byId.has(id))return {ready:false,reason:'unknown task'};
 // Receipt verifier must be provided by a trusted GitHub/CI controller, not agent JSON.
 if(typeof verifyReceipt!=='function')return {ready:false,reason:'trusted evidence verifier unavailable'};
 const missing=[];const seen=new Set();
 function requireDependency(dep) {
  if(seen.has(dep))return;seen.add(dep);const t=byId.get(dep);
  for(const child of t.dependsOn)requireDependency(child);
  const receipt=verifiedReceipts.get(dep);
  if(!receipt||receipt.repositoryId!==graph.repositoryId||receipt.taskId!==dep||!(/^[0-9a-f]{40}$/i.test(receipt.mergeSha??''))||!t.checks.every(c=>receipt.checks?.includes(c))||verifyReceipt(receipt,t)!==true)missing.push(dep);
 }
 for(const dep of byId.get(id).dependsOn)requireDependency(dep);
 return {ready:missing.length===0,missing};
}
if(process.argv[1]?.endsWith('validate-os-target.mjs')){
 const g=JSON.parse(readFileSync(new URL('../OS-TARGET.json',import.meta.url),'utf8'));
 const r=validateGraph(g);console.log(JSON.stringify(r,null,2));if(!r.ok)process.exitCode=1;
}
