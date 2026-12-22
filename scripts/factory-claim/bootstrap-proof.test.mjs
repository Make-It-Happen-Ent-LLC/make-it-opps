import test from 'node:test';import assert from 'node:assert/strict';
import {isolatedEnv,verifyNoProviderBootstrap} from './bootstrap-proof.mjs';
const SHA='a'.repeat(40);const runtime={reviewed:true,git:'/reviewed/bin/git',npm:'/reviewed/bin/npm',pathDirs:['/reviewed/bin']};
function fixture(){
 const calls=[];const proof={scope:'metadata-only',previewSHA:SHA,nativeDependenciesDigest:'x',port:'blocked',productTasksReleased:false};
 const args={cwd:'/test',expectedSHA:SHA,runtime,makeHome:()=>'/fresh/home',env:{PATH:'/bin',GITHUB_TOKEN:'not-a-real-key',PORT_CLIENT_SECRET:'fake',NEON_API_KEY:'fake',DATABASE_URL:'fake',NODE_OPTIONS:'fake'},
 adapter:{bootstrapProof:async()=>proof},exists:()=>false,
 run:(_cwd,e,c,a)=>{calls.push([c,a]);for(const k of ['GITHUB_TOKEN','PORT_CLIENT_SECRET','NEON_API_KEY','DATABASE_URL','NODE_OPTIONS'])assert.equal(e[k],undefined);
 if(c===runtime.git&&a[0]==='rev-parse')return SHA;if(c===runtime.git&&a[0]==='remote')return 'https://github.com/Make-It-Happen-Ent-LLC/make-it-opps.git';return ''}};
 return {calls,proof,args};
}
test('only exact local metadata and no-provider verification; still blocked',async()=>{const f=fixture();const r=await verifyNoProviderBootstrap(f.args);assert.equal(r.localVerify,'passed');assert.equal(r.port,'blocked');assert.equal(r.productTasksReleased,false);assert.deepEqual(f.calls.filter(([c])=>c===runtime.npm).map(x=>x[1]),[['run','factory:bootstrap'],['run','factory:verify']])});
test('wrong checkout SHA prevents npm',async()=>{const f=fixture();f.args.run=()=> 'b'.repeat(40);await assert.rejects(verifyNoProviderBootstrap(f.args),/Wrong checkout SHA/)});
test('dotenv presence denies local verify',async()=>{const f=fixture();f.args.exists=p=>p.endsWith('.env.local');await assert.rejects(verifyNoProviderBootstrap(f.args),/Unreviewed local/);assert.equal(f.calls.some(([c])=>c===runtime.npm),false)});
test('unknown provider secrets never flow to local process',()=>{const env=isolatedEnv({PATH:'/ambient',HOME:'/ambient/home',SOME_NEW_SECRET:'x',RESEND_API_KEY:'x'},runtime,'/fresh/home');assert.equal(env.PATH,'/reviewed/bin');assert.equal(env.HOME,'/fresh/home');assert.equal(env.SOME_NEW_SECRET,undefined);assert.equal(env.RESEND_API_KEY,undefined)});
test('dependency graph changes during bootstrap invalidate proof',async()=>{const f=fixture();let n=0;f.args.adapter.bootstrapProof=async()=>({...f.proof,nativeDependenciesDigest:++n===1?'x':'y'});await assert.rejects(verifyNoProviderBootstrap(f.args),/Metadata changed/)});

test('unreviewed runtime fails closed',async()=>{const f=fixture();f.args.runtime={...runtime,reviewed:false};await assert.rejects(verifyNoProviderBootstrap(f.args),/Reviewed absolute runtime/)});
