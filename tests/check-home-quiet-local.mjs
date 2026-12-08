import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';

const root=new URL(process.env.DJYS_FIXTURE_URL ?? 'http://127.0.0.1:18452/');
assert.ok(['localhost','127.0.0.1','[::1]'].includes(root.hostname),'Only local replay fixtures are supported.');
const output=process.env.DJYS_CAPTURE_DIR;
const dir=await mkdtemp(join(tmpdir(),'djys-quiet-'));
const child=spawn(process.env.CHROMIUM_BIN??'chromium',[
  '--headless','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank',
],{stdio:'ignore'});
let ws;
try{
  let port;
  for(let i=0;i<100&&!port;i++){
    try{port=Number((await readFile(join(dir,'DevToolsActivePort'),'utf8')).split('\n')[0]);}
    catch{await new Promise(resolve=>setTimeout(resolve,50));}
  }
  assert.ok(port,'Could not start test Chromium');
  const tabs=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(tabs.find(tab=>tab.type==='page').webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
  let id=0,onLoad;
  const pending=new Map();
  ws.addEventListener('message',e=>{
    const m=JSON.parse(e.data);
    if(m.method==='Page.loadEventFired')onLoad?.();
    const task=pending.get(m.id);
    if(!task)return;
    pending.delete(m.id);
    if(m.error)task.reject(Error(JSON.stringify(m.error)));else task.resolve(m.result);
  });
  const cmd=(method,params={})=>new Promise((resolve,reject)=>{
    const key=++id;
    pending.set(key,{resolve,reject});
    ws.send(JSON.stringify({id:key,method,params}));
  });
  const documentProbe=`(async()=>{
    await document.fonts.ready;
    const get=(q)=>document.querySelector(q);
    const rect=(e)=>{const a=e.getBoundingClientRect();return [a.x,a.y,a.width,a.height].map(Math.round)};
    const images=[...document.querySelectorAll('.st-experience-photo img')].map(e=>({
      loading:e.loading,decoding:e.decoding,priority:e.fetchPriority,srcset:e.srcset,alt:e.alt,
      visible:getComputedStyle(e.parentElement).contentVisibility,frame:rect(e.closest('.st-experience-photo')),
    }));
    return {close:rect(get('.st-close')),button:rect(get('.st-close .st-button')),guarantee:rect(get('.st-close .flagship-guarantee')),
      titleSize:getComputedStyle(get('.st-close .flagship-guarantee h2')).fontSize,
      documentWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,images,
      scene:get('.cn-shot-image').getAttribute('srcset'),src:get('.cn-shot-image').getAttribute('src')};
  })()`;
  async function visit(name,width){
    const loading=new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('Timed out loading '+name)),12000);
      onLoad=()=>{clearTimeout(timer);resolve();onLoad=null;};
    });
    await cmd('Page.navigate',{url:new URL(name+'.html',root).href});
    await loading;
    const p=await cmd('Runtime.evaluate',{expression:documentProbe,returnByValue:true,awaitPromise:true});
    assert.ok(!p.exceptionDetails,JSON.stringify(p.exceptionDetails));
    const reveal=await cmd('Runtime.evaluate',{expression:`(async()=>{
      const im=document.querySelector('.st-experience-photo img');
      im.scrollIntoView({block:'center',behavior:'instant'});
      try { await im.decode(); }catch { return 0; }
      return im.naturalWidth;
    })()`,returnByValue:true,awaitPromise:true});
    assert.ok(reveal.result.value>0,'The preserved Arena secondary photo must decode when scrolled into view');
    if(output && [390,1348].includes(width)){
      await cmd('Runtime.evaluate',{expression:`document.querySelector('.st-close').scrollIntoView({block:'start',behavior:'instant'})`,returnByValue:true});
      const a=await cmd('Page.captureScreenshot',{format:'png'});
      await writeFile(join(output,`${name}-${width}.png`),Buffer.from(a.data,'base64'));
    }
    return p.result.value;
  }
  await cmd('Page.enable');
  for(const width of [320,375,390,760,1024,1348,1536]){
    await cmd('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
    const a=await visit('baseline',width), b=await visit('patched',width);
    assert.ok(b.documentWidth>=b.scrollWidth,`overflow at ${width}`);
    assert.equal(a.images.length,4);
    assert.equal(b.images.length,a.images.length);
    for(const image of b.images){
      assert.equal(image.loading,'lazy');
      assert.equal(image.decoding,'async');
      assert.equal(image.priority,'low');
      assert.equal(image.visible,'auto');
      assert.ok(image.alt);
    }
    assert.deepEqual(a.images.map(x=>x.frame),b.images.map(x=>x.frame),'Gallery frames must remain reserved at identical sizes');
    assert.equal(a.src,b.src);
    assert.equal(a.scene,b.scene);
    if(width>=760) assert.ok(b.button[0]<b.guarantee[0] && b.guarantee[1] < b.button[1]+b.button[3],'Guarantee must appear alongside CTA');
    else assert.ok(b.guarantee[1]>b.button[1]+b.button[3],'Guarantee must remain beneath CTA on narrow screens');
    assert.ok(b.close[3]<a.close[3],`Close should be smaller at ${width}px`);
    console.log(JSON.stringify({width,closeHeightBefore:a.close[3],closeHeightAfter:b.close[3],guaranteeHeightBefore:a.guarantee[3],guaranteeHeightAfter:b.guarantee[3],guaranteeTitleBefore:a.titleSize,guaranteeTitleAfter:b.titleSize}));
  }
} finally {
  ws?.close();
  child.kill('SIGTERM');
  await new Promise(resolve=>{if(child.exitCode!==null)resolve();else{child.once('exit',resolve);setTimeout(resolve,1000).unref();}});
  await rm(dir,{recursive:true,force:true}).catch(()=>{});
}
