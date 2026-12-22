import test from "node:test";
import assert from "node:assert/strict";
import { claimTask } from "./claim-kernel.mjs";
const SHA="a".repeat(40), NEXT="b".repeat(40), W="c".repeat(40), DIGEST="e".repeat(64), now=()=>1000;
const policy={repositoryId:1445143963,issuer:"https://token.actions.githubusercontent.com",
 workflowRef:"Make-It-Happen-Ent-LLC/make-it-opps/.github/workflows/claim.yml@refs/heads/preview", workflowSHA:W,leaseMs:300000};
const request={repositoryId:policy.repositoryId,issueNumber:104,issueId:3456,expectedPreviewSHA:SHA};
function fixture(){
 const identity={verified:true,issuer:policy.issuer,workflowRef:policy.workflowRef,workflowSHA:W,runId:"123",runAttempt:"1",actorId:"42",repositoryId:policy.repositoryId};
 const issue={repositoryId:policy.repositoryId,id:request.issueId,number:104,state:"open",taskReady:true,contractVerified:true,stableSlug:"trusted-claim",claimAuthority:"github-ref"};
 const preview={protected:true,ref:"refs/heads/preview",sha:SHA};
 const proof={...identity,issueId:issue.id,previewSHA:SHA,expiresAt:1000000,acceptanceVerified:true,policyVerified:true};
 const deps={...proof,ready:true,readComplete:true,cycle:false,graphDigest:DIGEST};
 const calls={create:0,store:0};const refs=new Map(),receipts=[];
 const adapter={authenticateWorkflow:async()=>identity,readRepository:async()=>({id:policy.repositoryId}),readIssueMap:async()=>issue,
  readPreview:async()=>preview,readVerifiedFactoryReceipt:async()=>proof,readVerifiedDependencyReceipt:async()=>deps,
  inspectClaim:async(ref)=>({state:refs.has(ref)?"existing":"absent"}),
  createRefAtomic:async(ref,sha)=>{calls.create++;if(refs.has(ref))return {status:"exists"};refs.set(ref,sha);return {status:"created"}},
  readRef:async(ref)=>({sha:refs.get(ref)}),persistReceipt:async(r)=>{calls.store++;receipts.push(r);return {committed:true}}};
 return {adapter,calls,refs,receipts,identity,issue,preview,proof,deps};
}
const run=f=>claimTask(request,f.adapter,policy,now);
test("valid claim creates canonical ref exactly once with no provider credentials",async()=>{
 const f=fixture(),r=await run(f);
 assert.equal(r.status,"claimed");assert.equal(r.receipt.ref,"refs/heads/task/104-trusted-claim");
 assert.equal(r.receipt.actorId,"42");assert.equal(r.receipt.workflowSHA,W);assert.equal(r.receipt.providerCredentials,false);
 assert.equal(f.calls.create,1);assert.equal(f.calls.store,1);
});
test("duplicate attempt refuses; no force/delete/store",async()=>{const f=fixture();await run(f);assert.equal((await run(f)).code,"EXISTING_OR_UNKNOWN_CLAIM");assert.equal(f.calls.create,1);assert.equal(f.calls.store,1)});
test("concurrent claims share create-only lock; one claimed",async()=>{const f=fixture();const results=await Promise.all([run(f),run(f)]);assert.equal(results.filter(r=>r.status==="claimed").length,1);assert.equal(f.calls.store,1);assert.equal(f.refs.size,1)});
test("wrong repository id",async()=>{const f=fixture();f.adapter.readRepository=async()=>({id:99});assert.equal((await run(f)).code,"REPOSITORY_MISMATCH");assert.equal(f.calls.create,0)});
test("untrusted workflow fails",async()=>{const f=fixture();f.identity.workflowSHA=NEXT;assert.equal((await run(f)).code,"UNTRUSTED_WORKFLOW");assert.equal(f.calls.create,0)});
test("stale preview fails",async()=>{const f=fixture();f.preview.sha=NEXT;assert.equal((await run(f)).code,"STALE_OR_UNPROTECTED_PREVIEW");assert.equal(f.calls.create,0)});
test("unprotected preview fails",async()=>{const f=fixture();f.preview.protected=false;assert.equal((await run(f)).code,"STALE_OR_UNPROTECTED_PREVIEW");assert.equal(f.calls.create,0)});
test("Board-linked tasks cannot bypass Board",async()=>{const f=fixture();f.issue.boardTaskId="board:123";assert.equal((await run(f)).code,"BOARD_AUTHORITY_REQUIRED");assert.equal(f.calls.create,0)});
test("malicious or unstable slug fails",async()=>{const f=fixture();f.issue.stableSlug="../main";assert.equal((await run(f)).code,"ISSUE_MAP_MISMATCH");assert.equal(f.calls.create,0)});
test("dependency cycle or incomplete evidence fail closed",async()=>{for(const x of [{cycle:true},{readComplete:false},{ready:false}]){const f=fixture();Object.assign(f.deps,x);assert.equal((await run(f)).code,"DEPENDENCIES_NOT_READY");assert.equal(f.calls.create,0)}});
test("expired or mismatching trusted receipt fails",async()=>{for(const x of [{expiresAt:999},{runId:"other"},{previewSHA:NEXT}]){const f=fixture();Object.assign(f.proof,x);assert.equal((await run(f)).code,"INVALID_FACTORY_RECEIPT");assert.equal(f.calls.create,0)}});
test("expired existing branch is recovery only; no deletion",async()=>{const f=fixture();f.adapter.inspectClaim=async()=>({state:"expired"});assert.equal((await run(f)).code,"RECOVERY_REQUIRED");assert.equal(f.calls.create,0)});
test("moving preview after ref creation quarantines branch without deleting",async()=>{const f=fixture();let n=0;f.adapter.readPreview=async()=>({...f.preview,sha:++n===1?SHA:NEXT});const r=await run(f);assert.equal(r.status,"recovery-required");assert.equal(r.code,"PREVIEW_MOVED_AFTER_CLAIM");assert.equal(f.refs.size,1);assert.equal(f.calls.store,0)});
test("ambiguous create result is recovery, never retry",async()=>{const f=fixture();f.adapter.createRefAtomic=async()=>{f.calls.create++;throw Error("network timeout")};assert.equal((await run(f)).status,"recovery-required");assert.equal(f.calls.create,1)});
test("receipt commit failure is recovery; ref preserved",async()=>{const f=fixture();f.adapter.persistReceipt=async()=>({committed:false});const r=await run(f);assert.equal(r.status,"recovery-required");assert.equal(f.refs.size,1)});
test("dependency digest changing during claim quarantines ref",async()=>{const f=fixture();let n=0;f.adapter.readVerifiedDependencyReceipt=async()=>({...f.deps,graphDigest:++n===1?DIGEST:"f".repeat(64)});assert.equal((await run(f)).code,"DEPENDENCIES_CHANGED_AFTER_CLAIM");assert.equal(f.refs.size,1)});
test("Board linkage added after claim quarantines ref",async()=>{const f=fixture();let n=0;f.adapter.readIssueMap=async()=>({...f.issue,...(++n===1?{}:{boardTaskId:"new"})});assert.equal((await run(f)).code,"ISSUE_CHANGED_AFTER_CLAIM");assert.equal(f.refs.size,1)});

test("run attempt mismatch rejected",async()=>{const f=fixture();f.proof.runAttempt="2";assert.equal((await run(f)).code,"INVALID_FACTORY_RECEIPT");assert.equal(f.calls.create,0)});
test("expiry after receipt persistence is recovery rather than grant",async()=>{const f=fixture();let at=1000;f.adapter.persistReceipt=async()=>{at=1000000;return {committed:true}};const r=await claimTask(request,f.adapter,policy,()=>at);assert.equal(r.status,"recovery-required");assert.equal(r.code,"RECEIPT_EXPIRED_BEFORE_GRANT");assert.equal(f.refs.size,1)});
test("ref changed after persistence cannot grant",async()=>{const f=fixture();f.adapter.persistReceipt=async()=>{f.refs.set("refs/heads/task/104-trusted-claim",NEXT);return {committed:true}};const r=await run(f);assert.equal(r.status,"recovery-required");assert.equal(r.code,"REF_CHANGED_BEFORE_GRANT");});

test("blocked or unknown readiness refuses before create",async()=>{for(const taskReady of [false,undefined]){const f=fixture();f.issue.taskReady=taskReady;const r=await run(f);assert.equal(r.code,"TASK_NOT_READY");assert.equal(f.calls.create,0);assert.equal(f.calls.store,0)}});
test("task blocked after ref creation quarantines before receipt",async()=>{const f=fixture();let n=0;f.adapter.readIssueMap=async()=>({...f.issue,taskReady:++n===1});const r=await run(f);assert.equal(r.code,"ISSUE_CHANGED_AFTER_CLAIM");assert.equal(r.status,"recovery-required");assert.equal(f.calls.store,0);assert.equal(f.refs.size,1)});
test("task blocked after receipt persistence quarantines before grant",async()=>{const f=fixture();let n=0;f.adapter.readIssueMap=async()=>({...f.issue,taskReady:++n<3});const r=await run(f);assert.equal(r.code,"ISSUE_CHANGED_BEFORE_GRANT");assert.equal(r.status,"recovery-required");assert.equal(f.calls.store,1);assert.equal(f.refs.size,1)});
