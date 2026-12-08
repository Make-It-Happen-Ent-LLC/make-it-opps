import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';

const url=process.env.DJYS_LAYOUT_URL ?? 'http://localhost:3000/';
const parsed=new URL(url);
assert.ok(['localhost','127.0.0.1','[::1]'].includes(parsed.hostname), 'Run this CLI against a local build or local SSR fixture only.');
const capture=process.env.DJYS_CAPTURE_DIR;
const dir=await mkdtemp(join(tmpdir(),'djys-layout-chromium-'));
const chrome=spawn(process.env.CHROMIUM_BIN ?? 'chromium',[
  '--headless','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank',
],{stdio:'ignore'});
let socket;
try{
  let port;
  for(let i=0;i<100&&!port;i++){
    try{ port=Number((await readFile(join(dir,'DevToolsActivePort'),'utf8')).split('\n')[0]); }
    catch { await new Promise(resolve=>setTimeout(resolve,50)); }
  }
  assert.ok(port,'Could not start test Chromium');
  const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
  let id=0;
  const pending=new Map();
  const listeners=new Map();
  socket.addEventListener('message',event=>{
    const message=JSON.parse(event.data);
    if(message.id){
      const command=pending.get(message.id);
      pending.delete(message.id);
      if(message.error)command?.reject(Error(JSON.stringify(message.error)));else command?.resolve(message.result);
    }else if(listeners.has(message.method)){
      listeners.get(message.method)(message.params);
      listeners.delete(message.method);
    }
  });
  const send=(method,params={})=>new Promise((resolve,reject)=>{
    const request=++id;
    pending.set(request,{resolve,reject});
    socket.send(JSON.stringify({id:request,method,params}));
  });
  const js=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value;
  const load=()=>new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Browser did not finish loading')),20000);
    listeners.set('Page.loadEventFired',()=>{clearTimeout(timer);resolve();});
  });
  await send('Page.enable');
  const results=[];
  for(const width of [320,375,390,639,768,1023,1024,1280,1536]){
    const height=width<500?740:900;
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    const complete=load();
    await send('Page.navigate',{url});
    await complete;
    const result=await js(`(async()=>{
      await document.fonts.ready;
      const metrics=selector=>{
        const el=document.querySelector(selector);
        if(!el)return null;
        const b=el.getBoundingClientRect(),s=getComputedStyle(el);
        return {x:b.x,y:b.y,width:b.width,height:b.height,right:b.right,bottom:b.bottom,
          minHeight:s.minHeight,aspectRatio:s.aspectRatio,background:s.backgroundImage,position:s.position,visibility:s.visibility,opacity:s.opacity,
          scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,display:s.display};
      };
      return {width:innerWidth,documentWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,header:metrics('.site-header'),
        nav:metrics('.flagship-desktop-nav'), menu:metrics('.flagship-menu-toggle'),
        hero:metrics('.cn-frame[data-active="true"] .cn-headline'), cta:metrics('.cn-frame[data-active="true"] .cn-date'),
        sceneLink:metrics('.cn-frame[data-active="true"] .cn-scene-link'),
        controls:metrics('.cn-controls'),photo:metrics('.st-experience-3 .st-experience-photo'),
        moment:metrics('.cn-moment-controls button'),mask:getComputedStyle(document.querySelector('.cn-film')).maskImage};
    })()`);
    assert.ok(result?.hero&&result.cta&&result.photo,`Flagship route did not render at ${width}px`);
    results.push(result);
    if(capture&&[375,390,1536].includes(width)){
      const screenshot=await send('Page.captureScreenshot',{format:'png'});
      await writeFile(join(capture,`djys-${width}.png`),Buffer.from(screenshot.data,'base64'));
    }
  }
  for(const result of results){
    const {width,documentWidth,scrollWidth,header,nav,menu,hero,cta,sceneLink,controls,photo,moment,mask}=result;
    console.log(JSON.stringify({width,documentWidth,scrollWidth,heroRight:Math.round(hero.right),heroBottom:Math.round(hero.bottom),controlsTop:Math.round(controls.y),photoHeight:Math.round(photo.height),momentWidth:moment.width,mask}));
    assert.ok(scrollWidth<=documentWidth,`Horizontal document overflow at ${width}px`);
    assert.equal(header.position,'sticky',`Header loses stickiness at ${width}px`);
    assert.equal(Math.round(header.height),72,`Header is not 72px at ${width}px`);
    assert.equal(nav.display==='none',width<1024,`Incorrect navigation breakpoint at ${width}px`);
    assert.equal(menu.display==='none',width>=1024,`Incorrect menu breakpoint at ${width}px`);
    assert.ok(hero.right<=width+1&&hero.scrollWidth<=hero.clientWidth+1,`Hero headline clipped at ${width}px`);
    assert.ok(hero.bottom<=controls.y+1,`Headline overlaps controls at ${width}px`);
    assert.ok(cta.height>=44&&sceneLink.height>=44&&moment.width>=44&&moment.height>=44,`Under-sized control at ${width}px`);
    assert.ok(photo.height>=260&&photo.width>0,`Unreserved corporate image at ${width}px`);
    assert.equal(mask,'none',`Gradient image masking active at ${width}px`);
  }
} finally {
  socket?.close();
  chrome.kill('SIGTERM');
  await new Promise(resolve=>{if(chrome.exitCode!==null)resolve();else {chrome.once('exit',resolve);setTimeout(resolve,1000).unref();}});
  await rm(dir,{force:true,recursive:true}).catch(()=>{});
}
