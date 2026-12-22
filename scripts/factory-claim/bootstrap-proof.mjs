import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, isAbsolute, delimiter } from "node:path";
const CANONICAL=/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)Make-It-Happen-Ent-LLC\/make-it-opps(?:\.git)?\/?$/i;
const need=(v,msg)=>{if(!v)throw Error(msg)};
const allowedEnv=/^(?:SYSTEMROOT|WINDIR|LANG|LC_ALL)$/i;
export function isolatedEnv(env,runtime,home) {
 need(runtime?.reviewed===true&&isAbsolute(runtime.git)&&isAbsolute(runtime.npm)&&Array.isArray(runtime.pathDirs)
   &&runtime.pathDirs.length>0&&runtime.pathDirs.every(isAbsolute)&&isAbsolute(home),"Reviewed absolute runtime and isolated HOME required");
 return {...Object.fromEntries(Object.entries(env).filter(([k])=>allowedEnv.test(k))),
 PATH:runtime.pathDirs.join(delimiter),HOME:home,USERPROFILE:home,XDG_CONFIG_HOME:home,
 TMPDIR:home,TMP:home,TEMP:home,GIT_CONFIG_NOSYSTEM:"1",GIT_CONFIG_GLOBAL:join(home,"empty-git-config"),
 GIT_TERMINAL_PROMPT:"0",NPM_CONFIG_USERCONFIG:join(home,"empty-npmrc"),NPM_CONFIG_GLOBALCONFIG:join(home,"empty-global-npmrc"),
 CI:"true",DJYS_EVE_ENABLED:"false",DJYS_BOOKING_DECISIONS:"false",TURBO_TELEMETRY_DISABLED:"1"};
}
export function defaultRun(cwd,env,command,args,stdio="pipe") {
 const result=spawnSync(command,args,{cwd,env,encoding:"utf8",stdio,timeout:900000,shell:false});
 if(result.error||result.status!==0)throw Error(command+" did not complete successfully");
 return result.stdout?.trim()??"";
}
/**
 * Explicitly invoked only on a trusted checkout. No provider credentials passed to
 * build children. No runner or remote execution is started by this module.
 * Returns no proof if exact preview changed, checkout dirty, or command failed.
 */
export async function verifyNoProviderBootstrap({adapter,cwd,expectedSHA,env,runtime,makeHome=()=>mkdtempSync(join(tmpdir(),"djys-proof-")),run=defaultRun,exists=existsSync}) {
 need(/^[a-f0-9]{40}$/.test(expectedSHA),"Invalid expected SHA");
 const cleanEnv=isolatedEnv(env,runtime,makeHome());
 const git=(...args)=>run(cwd,cleanEnv,runtime.git,args);
 const inspectCheckout=()=>{
  need(git("rev-parse","HEAD")===expectedSHA,"Wrong checkout SHA");
  need(CANONICAL.test(git("remote","get-url","origin")),"Wrong canonical origin");
  need(!git("status","--porcelain"),"Dirty checkout");
  for(const name of [".env",".env.local",".env.production",".env.production.local",".env.test",".env.test.local",".env.development",".env.development.local",".npmrc"])
   need(!exists(join(cwd,name)),"Unreviewed local environment file");
 };
 inspectCheckout();
 let proof=await adapter.bootstrapProof();
 need(proof.scope==="metadata-only"&&proof.previewSHA===expectedSHA&&proof.productTasksReleased===false&&proof.port==="blocked","Wrong metadata proof");
 // npm executable is platform dependent; production GitHub runner uses Linux.
 need(process.platform!=="win32"||run!==defaultRun,"Windows runner needs reviewed npm process invocation");
 for(const cmd of ["factory:bootstrap","factory:verify"])run(cwd,cleanEnv,runtime.npm,["run",cmd],"inherit");
 inspectCheckout();
 const after=await adapter.bootstrapProof();
 need(after.previewSHA===expectedSHA&&after.nativeDependenciesDigest===proof.nativeDependenciesDigest&&after.graphDigest===proof.graphDigest&&after.port==="blocked","Metadata changed during verification");
 return {...after,scope:"metadata-and-secret-free-checkout-verification",localBootstrap:"passed",localVerify:"passed",port:"blocked",claimProvisioning:"blocked",productTasksReleased:false,inheritedProviderEnv:false,providerGrantsIssued:false,filesystemCredentialIsolation:"not-proven",egressIsolation:"not-proven"};
}
