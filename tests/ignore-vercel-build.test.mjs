import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const script = fileURLToPath(new URL('../scripts/ignore-vercel-build.mjs', import.meta.url));
test('only documentation changes since the last successful deployment can skip builds', () => {
  const cwd=mkdtempSync(join(tmpdir(),'djys-ignore-'));
  const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  const commit=(message)=>{git('add','.');git('commit','-m',message);return git('rev-parse','HEAD');};
  const check=(base,head)=>spawnSync(process.execPath,[script],{cwd,env:{...process.env,VERCEL_GIT_PREVIOUS_SHA:base,VERCEL_GIT_COMMIT_SHA:head}}).status;
  try {
    git('init');git('config','user.email','test@example.invalid');git('config','user.name','CI fixture');
    writeFileSync(join(cwd,'README.md'),'old');mkdirSync(join(cwd,'app'));mkdirSync(join(cwd,'docs'));
    writeFileSync(join(cwd,'app','page.tsx'),'old');
    const base=commit('base');
    writeFileSync(join(cwd,'README.md'),'new');writeFileSync(join(cwd,'docs','notes.md'),'notes');
    const docs=commit('docs only');
    assert.equal(check(base,docs),0);
    assert.equal(check('',docs),1);
    assert.equal(check(docs,docs),1);
    writeFileSync(join(cwd,'app','page.tsx'),'new');const runtime=commit('runtime');
    writeFileSync(join(cwd,'README.md'),'newer');const extraDocs=commit('more docs');
    assert.equal(check(docs,extraDocs),1,'must not ignore earlier code from multi-commit push');
    assert.equal(check(runtime,extraDocs),0);
    assert.equal(check('a'.repeat(40),extraDocs),1);
    writeFileSync(join(cwd,'docs','runtime.json'),'{}');const json=commit('data');
    assert.equal(check(extraDocs,json),1,'non-Markdown docs may be runtime inputs');
  } finally {rmSync(cwd,{recursive:true,force:true});}
});

// Vercel's production deployment validator requires this field even when
// native CI accepts a bootstrapping config without it.
test('CI bootstrap configuration passes the required deployment schema shape', () => {
  const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
  const bootstrap=config.ci.bootstrapping;
  assert.ok(Object.hasOwn(bootstrap,'installEnv'));
  assert.deepEqual(bootstrap.installEnv, {});
  assert.equal(bootstrap.resources.vcpus,2);
});
