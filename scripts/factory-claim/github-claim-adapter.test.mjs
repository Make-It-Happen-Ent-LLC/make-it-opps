import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createAdapter, makeGitHubClient, GitHubHttpError } from './github-claim-adapter.mjs';
const repo='Make-It-Happen-Ent-LLC/make-it-opps',base='/repos/'+repo,id=1445143963,sha='a'.repeat(40);
const root={issueNumber:104,issueId:2000,id:'FACTORY-00'};
const graph={repository:repo,repositoryId:id,version:1,rulesetId:30243452,factoryGate:root,
 tasks:Array.from({length:17},(_,i)=>({issueNumber:87+i,issueId:1000+i,id:'OS-'+String(i).padStart(2,'0'),dependencyIssues:i?[86+i]:[]}))};
function fixture(){
 const rules={id:30243452,target:'branch',enforcement:'active',bypass_actors:[],conditions:{ref_name:{include:['refs/heads/preview','refs/heads/production'],exclude:[]}},
 rules:[{type:'deletion'},{type:'non_fast_forward'},{type:'required_linear_history'},{type:'pull_request',parameters:{allowed_merge_methods:['squash']}},
 {type:'required_status_checks',parameters:{strict_required_status_checks_policy:true,required_status_checks:[{context:'CI',integration_id:15368},{context:'Vercel CI',integration_id:8329}]}}]};
 const workflowPolicy={workflowRef:repo+'/.github/workflows/claim.yml@refs/heads/preview',workflowSHA:sha,issuer:'github-actions-protected-run',workflowId:321,workflowPath:'.github/workflows/claim.yml'};
 const env={GITHUB_ACTIONS:'true',GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REF:'refs/heads/preview',GITHUB_REPOSITORY:repo,GITHUB_REPOSITORY_ID:String(id),GITHUB_WORKFLOW_REF:workflowPolicy.workflowRef,GITHUB_WORKFLOW_SHA:sha,GITHUB_SHA:sha,GITHUB_RUN_ID:'123',GITHUB_ACTOR_ID:'456',GITHUB_RUN_ATTEMPT:'1'};
 const run={id:123,repository:{id},head_repository:{id},head_branch:'preview',head_sha:sha,event:'workflow_dispatch',workflow_id:321,actor:{id:456},run_attempt:1,status:'in_progress',path:workflowPolicy.workflowPath};
 const state={sha,drift:false,post:[],badId:false,run,rules,graphDrift:false,labels:[{name:'task:ready'}]};
 const entries=new Map([root,...graph.tasks].map(t=>[t.issueNumber,t]));
 const issue=n=>({number:n,id:entries.get(n).issueId,repository_url:'https://api.github.com'+base,state:'open',labels:state.labels});
 const request=async(path,method='GET',body)=>{
  if(method!=='GET'){state.post.push({path,method,body});return {data:{ref:body.ref,object:{sha:body.sha}}}}
  const clean=path.split('?')[0];
  if(clean===base)return {data:{id,full_name:repo,default_branch:'preview'}};
  if(clean===base+'/contents/OS-TARGET.json'){assert.equal(path,clean+'?ref='+sha);const bytes=Buffer.from(JSON.stringify(state.graphDrift?{...graph,version:2}:graph));return {data:{type:'file',path:'OS-TARGET.json',encoding:'base64',content:bytes.toString('base64'),sha:createHash('sha1').update(Buffer.concat([Buffer.from('blob '+bytes.length+'\0'),bytes])).digest('hex')}}};
  if(clean===base+'/branches/preview')return {data:{name:'preview',protected:true,commit:{sha:state.sha}}};
  if(clean===base+'/rulesets/30243452')return {data:rules};
  if(clean===base+'/actions/runs/123')return {data:run};
  const m=clean.match(/\/issues\/(\d+)(?:\/dependencies\/blocked_by)?$/);
  if(m){const n=Number(m[1]),t=entries.get(n);
   if(clean.endsWith('blocked_by'))return {data:state.drift&&n===87?[]:n===104?[]:n===87?[issue(104)]:t.dependencyIssues.map(issue)};
   return {data:{...issue(n),...(state.badId&&n===104?{id:9}:{})}}}
  if(clean.includes('/git/ref/'))throw new GitHubHttpError(404);
  throw Error('unhandled '+path);
 };
 const make=(overrides={})=>createAdapter({request,graph,expectedPreviewSHA:sha,workflowPolicy,env,verifyEntrypoint:async a=>({...a,verified:true,immutableEntrypoint:true,issuer:workflowPolicy.issuer}),...overrides});
 return {state,make,env,workflowPolicy,request};
}
test('metadata bootstrap: 18 mapped issue and native edge sets; Port remains blocked',async()=>{
 const f=fixture(),p=await f.make().bootstrapProof();assert.equal(p.issuesVerified,18);assert.equal(p.port,'blocked');assert.equal(p.claimProvisioning,'blocked');assert.equal(p.productTasksReleased,false);assert.equal(f.state.post.length,0);
});
test('native graph drift fails closed',async()=>{const f=fixture();f.state.drift=true;await assert.rejects(f.make().bootstrapProof(),/Native dependency drift/);});
test('immutable issue ID mismatch rejected',async()=>{const f=fixture();f.state.badId=true;await assert.rejects(f.make().bootstrapProof(),/Issue identity mismatch/);});
test('moved preview fails metadata proof before any create',async()=>{const f=fixture();f.state.sha='b'.repeat(40);await assert.rejects(f.make().bootstrapProof(),/Preview moved/);assert.equal(f.state.post.length,0)});
test('ruleset bypass rejected',async()=>{const f=fixture();f.state.rules.bypass_actors=[{id:1}];await assert.rejects(f.make().bootstrapProof(),/Ruleset has bypass/)});
test('CI app mismatch rejected',async()=>{const f=fixture();f.state.rules.rules.at(-1).parameters.required_status_checks[0].integration_id=0;await assert.rejects(f.make().bootstrapProof(),/App-pinned check/);});
test('protected workflow run exact identity',async()=>{const f=fixture();const r=await f.make().authenticateWorkflow();assert.equal(r.actorId,'456');f.state.run.head_branch='task/104-factory-00';await assert.rejects(f.make().authenticateWorkflow(),/Workflow API identity mismatch/)});
test('no writes when receipts unavailable even if allowWrite passed',async()=>{const f=fixture();await assert.rejects(f.make({allowWrite:true}).createRefAtomic('refs/heads/task/104-factory-00',sha),/writes disabled/);assert.equal(f.state.post.length,0)});
test('untrusted claim authority remains unknown on existing map',async()=>{const f=fixture();assert.equal((await f.make().readIssueMap(87)).claimAuthority,'unknown')});
test('HTTP client restricts host, redirect and paths',async()=>{let opts;const request=makeGitHubClient('test-token',async(url,o)=>{opts=o;assert.equal(url.origin,'https://api.github.com');return {ok:true,json:async()=>({}),headers:{get:()=>null}}});await request(base);assert.equal(opts.redirect,'error');await assert.rejects(request('/repos/other/repo'),/boundary/)});

test('unpinned graph or drift rejected',async()=>{const f=fixture();f.state.graphDrift=true;await assert.rejects(f.make().bootstrapProof(),/OS-TARGET differs/)});
test('no locally synthesized trust if entrypoint verifier absent',async()=>{const f=fixture();await assert.rejects(f.make({verifyEntrypoint:null}).authenticateWorkflow(),/verifier unavailable/)});
test('entrypoint attestation attempt mismatch refused',async()=>{const f=fixture();await assert.rejects(f.make({verifyEntrypoint:async a=>({...a,verified:true,immutableEntrypoint:true,issuer:f.workflowPolicy.issuer,runAttempt:'2'})}).authenticateWorkflow(),/attestation invalid/)});
test('public missing bypass actors yields partial metadata, never complete rule proof',async()=>{const f=fixture();delete f.state.rules.bypass_actors;const a=f.make();const r=await a.bootstrapProof();assert.equal(r.bypassInspection,'unavailable');assert.equal(r.completeRulesetInspection,false);assert.equal(r.issuesVerified,18);assert.equal(r.claimProvisioning,'blocked');await assert.rejects(a.readPreview(),/bypass actor inspection unavailable/);assert.equal(f.state.post.length,0)});
test('explicit empty bypass list yields complete rule inspection but not claim',async()=>{const f=fixture();const r=await f.make().bootstrapProof();assert.equal(r.bypassInspection,'verified-empty');assert.equal(r.completeRulesetInspection,true);assert.equal(r.claimProvisioning,'blocked')});
test('explicit nonempty bypass list fails even metadata mode',async()=>{const f=fixture();f.state.rules.bypass_actors=[{id:1}];await assert.rejects(f.make().bootstrapProof(),/Ruleset has bypass/);await assert.rejects(f.make().readPreview(),/Ruleset has bypass/);});
test('malformed explicit bypass field is not unavailable evidence',async()=>{const f=fixture();f.state.rules.bypass_actors=null;await assert.rejects(f.make().bootstrapProof(),/Unexpected bypass actor evidence/)});
test('unknown bypass inspection blocks create even if synthetic trust prerequisites present',async()=>{const f=fixture();delete f.state.rules.bypass_actors;const a=f.make({allowWrite:true,verifiedStore:{verifiedImmutable:true,createOnly:async()=>{},read:async()=>null},receiptVerifier:async()=>({verified:true})});await a.authenticateWorkflow();await assert.rejects(a.createRefAtomic('refs/heads/task/104-factory-00',sha),/bypass actor inspection unavailable/);assert.equal(f.state.post.length,0)});

test('permanent lane exclusion or absent exclusion evidence fails closed',async()=>{for(const exclude of [undefined,['refs/heads/production'],['refs/heads/*']]){const f=fixture();f.state.rules.conditions.ref_name.exclude=exclude;await assert.rejects(f.make().bootstrapProof(),/Permanent lane exclusions not permitted/);}});
test('ready state is derived from server labels and competing lifecycle status refuses',async()=>{const f=fixture();assert.equal((await f.make().readIssueMap(87)).taskReady,true);for(const labels of [[],[{name:'task:blocked'}],[{name:'task:ready'},{name:'task:blocked'}],[{name:'task:ready'},{name:'task:claimed'}]]){f.state.labels=labels;assert.equal((await f.make().readIssueMap(87)).taskReady,false);}f.state.labels=undefined;await assert.rejects(f.make().readIssueMap(87),/Issue labels unavailable/)});
