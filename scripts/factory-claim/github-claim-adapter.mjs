import { createHash } from "node:crypto";
const REPO="Make-It-Happen-Ent-LLC/make-it-opps", ID=1445143963, RULESET=30243452, ROOT=104;
const API="https://api.github.com", BASE="/repos/"+REPO;
const sha=v=>typeof v==="string"&&/^[a-f0-9]{40}$/.test(v);
const safeId=v=>Number.isSafeInteger(v)&&v>0;
const need=(v,msg)=>{if(!v)throw new Error(msg)};
const digest=value=>createHash("sha256").update(JSON.stringify(value)).digest("hex");
export class GitHubHttpError extends Error { constructor(status){super("GitHub HTTP "+status);this.status=status} }
export function makeGitHubClient(token,fetchImpl=fetch) {
  need(typeof token==="string"&&token.length>0,"Missing scoped GITHUB_TOKEN");
  return async function request(path,method="GET",body) {
    need(path.startsWith(BASE+"/")||path===BASE,"GitHub repository boundary");
    const url=new URL(path,API);need(url.origin===API,"Unexpected API host");
    const response=await fetchImpl(url,{method,redirect:"error",headers:{Authorization:"Bearer "+token,
      Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2026-03-10","Content-Type":"application/json"},
      ...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(20000)});
    if(!response.ok)throw new GitHubHttpError(response.status);
    return {data:await response.json(),link:response.headers.get("link")};
  };
}
async function pages(request,path) {
  const result=[]; let url=path+(path.includes("?")?"&":"?")+"per_page=100",seen=new Set();
  for(let page=0;page<20;page++){
    need(!seen.has(url),"Pagination cycle");seen.add(url);
    const res=await request(url);need(Array.isArray(res.data),"Invalid list");
    result.push(...res.data);if(!res.link)return result;
    const next=[...res.link.matchAll(/<([^>]+)>;\s*rel="next"/g)];
    if(!next.length)return result;
    need(next.length===1,"Ambiguous pagination");const u=new URL(next[0][1]);
    need(u.origin===API&&u.pathname===path.split("?")[0],"Unexpected pagination path");
    url=u.pathname+u.search;
  }
  throw new Error("Dependency pagination bound exceeded");
}
function mapRecords(graph) {
  need(graph?.repository===REPO&&graph.repositoryId===ID&&graph.version===1&&graph.factoryGate?.issueNumber===ROOT
    &&graph.rulesetId===RULESET&&Array.isArray(graph.tasks),"Wrong OS graph");
  const all=[graph.factoryGate,...graph.tasks];const records=new Map();
  for(const t of all){
    need(safeId(t.issueId)&&safeId(t.issueNumber)&&!records.has(t.issueNumber),"Invalid issue map");
    if(t.issueNumber===ROOT)need(!t.dependencyIssues||t.dependencyIssues.length===0,"Factory gate must have no dependencies");
    else need(Array.isArray(t.dependencyIssues)&&!t.dependencyIssues.includes(ROOT),"Global gate must not appear in mapped product dependencies");
    const dependencies=t.issueNumber===ROOT?[]:(t.issueNumber===87?[ROOT,...t.dependencyIssues]:[...t.dependencyIssues]);
    need(new Set(dependencies).size===dependencies.length&&dependencies.every(safeId),"Invalid dependency map");
    // issue number + stable code, not mutable issue title.
    records.set(t.issueNumber,{...t,dependencies,stableSlug:t.id.toLowerCase(),claimAuthority:t.claimAuthority??"unknown"});
  }
  need(records.size===18&&records.has(87),"Expected #104 and seventeen OS tasks");return records;
}
function requireRuleset(r,{metadataOnly=false}={}) {
  need(r?.id===RULESET&&r.enforcement==="active"&&r.target==="branch","Unexpected ruleset");
  need(Array.isArray(r.conditions?.ref_name?.include)&&r.conditions.ref_name.include.includes("refs/heads/preview")
    &&r.conditions.ref_name.include.includes("refs/heads/production"),"Permanent lane rules missing");
  need(Array.isArray(r.conditions.ref_name.exclude)&&r.conditions.ref_name.exclude.length===0,"Permanent lane exclusions not permitted");
  let bypassInspection;
  if(r.bypass_actors===undefined){
    need(metadataOnly,"Ruleset bypass actor inspection unavailable");
    bypassInspection="unavailable";
  } else {
    need(Array.isArray(r.bypass_actors),"Unexpected bypass actor evidence");
    need(r.bypass_actors.length===0,"Ruleset has bypass");
    bypassInspection="verified-empty";
  }
  const rules=new Map(r.rules.map(rule=>[rule.type,rule]));
  for(const t of ["deletion","non_fast_forward","pull_request","required_linear_history","required_status_checks"])need(rules.has(t),"Missing rule "+t);
  const pr=rules.get("pull_request").parameters;
  need(JSON.stringify(pr.allowed_merge_methods)==='["squash"]',"Squash-only policy missing");
  const checks=rules.get("required_status_checks").parameters;
  need(checks.strict_required_status_checks_policy===true,"Checks not strict");
  for(const [context,app] of [["CI",15368],["Vercel CI",8329]])need(checks.required_status_checks.some(c=>c.context===context&&c.integration_id===app),"App-pinned check missing "+context);
  return bypassInspection;
}
export function createAdapter({request, graph, expectedPreviewSHA, workflowPolicy, env, allowWrite=false, verifiedStore=null, receiptVerifier=null,verifyEntrypoint=null}) {
  need(sha(expectedPreviewSHA),"Expected exact Preview SHA");
  const records=mapRecords(graph);
  let graphProof;
  async function readPinnedGraph(){
    if(!graphProof){
      const r=(await request(BASE+"/contents/OS-TARGET.json?ref="+expectedPreviewSHA)).data;
      need(r.type==="file"&&r.path==="OS-TARGET.json"&&r.encoding==="base64"&&typeof r.content==="string"&&sha(r.sha),"Invalid exact-ref graph content");
      const bytes=Buffer.from(r.content,"base64");
      const blob=createHash("sha1").update(Buffer.concat([Buffer.from("blob "+bytes.length+"\0"),bytes])).digest("hex");
      need(blob===r.sha,"Git blob digest mismatch");
      need(digest(JSON.parse(bytes.toString("utf8")))===digest(graph),"OS-TARGET differs from protected exact-ref content");
      graphProof={blobSHA:blob,graphDigest:createHash("sha256").update(bytes).digest("hex")};
    }
    return graphProof;
  }
  const readRepository=async()=>{const r=(await request(BASE)).data;need(r.id===ID&&r.full_name.toLowerCase()===REPO.toLowerCase()&&r.default_branch==="preview","Repo identity mismatch");return r};
  const readPreviewWithMode=async(metadataOnly)=>{
    await readRepository();const r=(await request(BASE+"/branches/preview")).data;
    need(r.name==="preview"&&r.protected===true&&sha(r.commit.sha),"Preview not protected");
    const bypassInspection=requireRuleset((await request(BASE+"/rulesets/"+RULESET)).data,{metadataOnly});
    return {ref:"refs/heads/preview",sha:r.commit.sha,protected:true,bypassInspection};
  };
  const readPreview=()=>readPreviewWithMode(false);
  const readIssueMap=async n=>{
    await readPinnedGraph();const t=records.get(n);need(t,"Unmapped issue");
    const issue=(await request(BASE+"/issues/"+n)).data;
    need(issue.repository_url===API+BASE&&issue.number===n&&issue.id===t.issueId&&!issue.pull_request,"Issue identity mismatch");
    need(Array.isArray(issue.labels)&&issue.labels.every(label=>typeof label?.name==="string"),"Issue labels unavailable");
    const labels=issue.labels.map(label=>label.name);
    const taskReady=labels.includes("task:ready")&&!labels.some(label=>["task:blocked","task:claimed","task:review","task:verified","task:attention"].includes(label));
    return {repositoryId:ID,id:issue.id,number:n,state:issue.state,taskReady,contractVerified:true,stableSlug:t.stableSlug,
      claimAuthority:t.claimAuthority,boardTaskId:t.boardTaskId??null};
  };
  const readNativeDeps=async n=>{
    await readPinnedGraph();const t=records.get(n);need(t,"Unmapped dependency");
    const arr=await pages(request,BASE+"/issues/"+n+"/dependencies/blocked_by");
    const actual=arr.map(d=>{const record=records.get(d.number);need(record&&record.issueId===d.id&&d.repository_url===API+BASE&&!d.pull_request,"Dependency identity mismatch");return d.number});
    const expected=[...t.dependencies].sort((a,b)=>a-b);const observed=[...actual].sort((a,b)=>a-b);
    need(new Set(observed).size===observed.length&&JSON.stringify(expected)===JSON.stringify(observed),"Native dependency drift on #"+n);
    return observed;
  };
  // #104 is bootstrap metadata proof only. No claim or acceptance, no Port receipt,
  // no model or provider execution. Verify all 18 issue records + native edges.
  const bootstrapProof=async()=>{
    const preview=await readPreviewWithMode(true);need(preview.sha===expectedPreviewSHA,"Preview moved");
    const pinnedGraph=await readPinnedGraph();
    const edges=[];for(const n of [...records.keys()].sort((a,b)=>a-b)){await readIssueMap(n);edges.push([n,await readNativeDeps(n)])}
    const after=await readPreviewWithMode(true);
    need(after.sha===preview.sha,"Preview moved during proof");
    need(after.bypassInspection===preview.bypassInspection,"Bypass inspection changed during proof");
    return Object.freeze({scope:"metadata-only",repositoryId:ID,issueNumber:ROOT,previewSHA:preview.sha,
      rulesetId:RULESET,bypassInspection:preview.bypassInspection,completeRulesetInspection:preview.bypassInspection==="verified-empty",graphBlobSHA:pinnedGraph.blobSHA,graphDigest:pinnedGraph.graphDigest,issuesVerified:edges.length,nativeDependenciesDigest:digest(edges),
      claimProvisioning:"blocked",port:"blocked",productTasksReleased:false,providerCredentials:false});
  };
  // Trusted current workflow identity check: compare server-returned run metadata
  // with pinned protected workflow and trusted runner context. No OIDC claims
  // are fabricated; adapter assumes entrypoint itself is immutable and protected.
  let workflowVerified=false;
  const authenticateWorkflow=async()=>{
    need(typeof verifyEntrypoint==="function","Trusted entrypoint verifier unavailable");
    need(env.GITHUB_ACTIONS==="true"&&env.GITHUB_EVENT_NAME==="workflow_dispatch"&&env.GITHUB_REF==="refs/heads/preview"
      &&env.GITHUB_REPOSITORY===REPO&&Number(env.GITHUB_REPOSITORY_ID)===ID
      &&env.GITHUB_WORKFLOW_REF===workflowPolicy.workflowRef&&env.GITHUB_WORKFLOW_SHA===workflowPolicy.workflowSHA
      &&sha(workflowPolicy.workflowSHA)&&env.GITHUB_SHA===expectedPreviewSHA&&/^\d+$/.test(env.GITHUB_RUN_ID)
      &&/^\d+$/.test(env.GITHUB_ACTOR_ID)&&/^\d+$/.test(env.GITHUB_RUN_ATTEMPT),"Untrusted workflow context");
    const run=(await request(BASE+"/actions/runs/"+env.GITHUB_RUN_ID)).data;
    need(String(run.id)===env.GITHUB_RUN_ID&&run.repository?.id===ID&&run.head_repository?.id===ID
      &&run.head_branch==="preview"&&run.head_sha===expectedPreviewSHA&&run.event==="workflow_dispatch"
      &&run.workflow_id===workflowPolicy.workflowId&&String(run.actor?.id)===env.GITHUB_ACTOR_ID
      &&String(run.run_attempt)===env.GITHUB_RUN_ATTEMPT&&run.status==="in_progress"
      &&run.path===workflowPolicy.workflowPath,"Workflow API identity mismatch");
    const verified=await verifyEntrypoint({repositoryId:ID,workflowRef:workflowPolicy.workflowRef,workflowSHA:workflowPolicy.workflowSHA,runId:env.GITHUB_RUN_ID,runAttempt:env.GITHUB_RUN_ATTEMPT,actorId:env.GITHUB_ACTOR_ID});
    need(verified?.verified===true&&verified.repositoryId===ID&&verified.workflowRef===workflowPolicy.workflowRef&&verified.workflowSHA===workflowPolicy.workflowSHA
      &&verified.runId===env.GITHUB_RUN_ID&&verified.runAttempt===env.GITHUB_RUN_ATTEMPT&&verified.actorId===env.GITHUB_ACTOR_ID
      &&verified.issuer===workflowPolicy.issuer&&verified.immutableEntrypoint===true,"Entrypoint attestation invalid");
    workflowVerified=true;
    return {verified:true,issuer:verified.issuer,workflowRef:verified.workflowRef,workflowSHA:verified.workflowSHA,
      runId:verified.runId,runAttempt:verified.runAttempt,actorId:verified.actorId,repositoryId:ID};
  };
  const verifyReceipt=async(kind,issue,preview,identity)=>{
    need(typeof receiptVerifier==="function","Trusted acceptance/Port receipt verifier unavailable");
    const proof=await receiptVerifier(kind,issue,preview,identity);
    // This verifier must independently verify acceptance, pinned CI apps and exact Preview ancestry.
    need(proof?.verified===true,"Unverified provider/factory receipt");return proof;
  };
  const readRef=async ref=>{
    need(/^refs\/heads\/task\/\d+-[a-z0-9-]+$/.test(ref),"Invalid task ref");
    try {const r=(await request(BASE+"/git/ref/"+ref.slice(5))).data;need(r.ref===ref&&sha(r.object?.sha),"Ref mismatch");return {sha:r.object.sha}}
    catch(e){if(e instanceof GitHubHttpError&&e.status===404)return null;throw e}
  };
  const writesReady=()=>allowWrite===true&&workflowVerified===true&&verifiedStore?.verifiedImmutable===true
    &&typeof verifiedStore.createOnly==="function"&&typeof verifiedStore.read==="function"
    &&typeof receiptVerifier==="function";
  return {bootstrapProof,readRepository,readPreview,readNativeDeps,readIssueMap,authenticateWorkflow,
    readVerifiedFactoryReceipt:(...a)=>verifyReceipt("factory",...a),
    readVerifiedDependencyReceipt:async(issue,preview,identity)=>{
      for(const n of records.keys())await readNativeDeps(n);return verifyReceipt("dependencies",issue,preview,identity);
    },inspectClaim:async ref=>{const r=await readRef(ref);return {state:r?"existing":"absent"}},
    readRef,createRefAtomic:async(ref,base)=>{
      need(writesReady(),"Claim writes disabled pending immutable receipt store and acceptance verifier");
      need(/^refs\/heads\/task\/\d+-[a-z0-9-]+$/.test(ref)&&base===expectedPreviewSHA,"Invalid ref create target");
      need((await readPreview()).sha===base,"Preview moved before ref creation");
      try{const r=(await request(BASE+"/git/refs","POST",{ref,sha:base})).data;need(r.ref===ref&&r.object.sha===base,"Unknown create outcome");return {status:"created"}}
      catch(e){if(e instanceof GitHubHttpError&&e.status===422){if(await readRef(ref))return {status:"exists"};}throw e;}
    },persistReceipt:async receipt=>{
      need(writesReady(),"Receipt store unavailable");
      need((await readPreview()).sha===expectedPreviewSHA,"Preview moved before receipt persist");
      await verifiedStore.createOnly(receipt.ref,receipt);
      const observed=await verifiedStore.read(receipt.ref);
      return {committed:JSON.stringify(observed)===JSON.stringify(receipt)};
    }};
}
