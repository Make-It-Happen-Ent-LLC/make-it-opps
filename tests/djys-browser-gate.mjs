import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const packagePath = process.env.DJYS_PLAYWRIGHT_MODULE;
const { chromium } = await import(packagePath ? pathToFileURL(resolve(packagePath)).href : 'playwright');
const target = new URL(process.env.DJYS_BASE_URL || '');
const runFixture = process.env.DJYS_INQUIRY_FIXTURE === '1';
const onlyFixture = process.env.DJYS_ONLY_INQUIRY_FIXTURE === '1';
assert.ok(!onlyFixture || runFixture, 'Fixture-only requires DJYS_INQUIRY_FIXTURE=1.');
const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(target.hostname);
assert.ok(target.origin !== 'null' && !target.username && !target.password && target.pathname === '/' && !target.search && !target.hash);
assert.ok(target.protocol === 'https:' || (target.protocol === 'http:' && loopback));
assert.ok(!runFixture || loopback, 'Inquiry fixture is loopback-only.');
const browser = await chromium.launch({headless:true, ...(process.env.DJYS_CHROMIUM && {executablePath:process.env.DJYS_CHROMIUM})});
const evidence = {target:target.origin, inquiryMode:runFixture?'browser transport fixture (no database or email)':'not-run (write-blocked live smoke)', checks:[]};
let failure;
async function check(name, fn) {
  try { await fn(); evidence.checks.push({name,pass:true}); }
  catch(error) { evidence.checks.push({name,pass:false,error:String(error.message).split('\n')[0]}); failure ??= error; }
}

function playbook(context) {
  const state = {mode:'deny',payloads:[],next:0};
  return context.route('**/*', async route=>{
    const request=route.request();
    const url=new URL(request.url());
    if (['GET','HEAD'].includes(request.method()) && (url.origin === target.origin || ['image','media','font'].includes(request.resourceType()))) {
      return route.continue();
    }
    if (runFixture && state.mode==='fixture' && request.method()==='POST' && url.origin===target.origin && url.pathname==='/api/inquiries') {
      state.payloads.push(request.postDataJSON());
      const attempt=state.next++;
      if(attempt===0) return route.fulfill({status:200,json:{ok:false,message:'Not a receipt.'}});
      if(attempt===1) return route.fulfill({status:503,json:{error:'Test-only temporary outage.'}});
      return route.fulfill({status:201,json:{ok:true,leadId:4711,message:'Test-only receipt.'}});
    }
    return route.abort();
  }).then(()=>state);
}
async function land(page,path) {
  const response = await page.goto(new URL(path,target).href,{waitUntil:'domcontentloaded',timeout:25000});
  assert.equal(response?.status(),200,path);
  assert.equal(new URL(page.url()).origin,target.origin,`unexpected auth wall or redirect: ${path}`);
  await page.locator('h1').first().waitFor({state:'visible',timeout:10000});
}
async function noOverflow(page) {
  const size=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,width:document.documentElement.scrollWidth}));
  assert.ok(size.width<=size.viewport+2,`horizontal overflow: ${size.width} > ${size.viewport}`);
}

try {
  for (const [width,reduce] of onlyFixture?[[375,true]]:[[375,true],[1440,false]]) {
    const context=await browser.newContext({viewport:{width,height:900},reducedMotion:reduce?'reduce':'no-preference',serviceWorkers:'block'});
    const traffic=await playbook(context);
    const page=await context.newPage();
    if(!onlyFixture) for (const path of ['/', '/sports', '/weddings', '/corporate-events', '/live', '/music', '/about']) {
      await check(`${width}px ${path}: page, CTA and no horizontal overflow`,async()=>{
        await land(page,path);
        assert.equal(await page.locator('h1').count(),1);
        await page.locator('header a[href^="/booking"]').first().waitFor({state:'visible'});
        await noOverflow(page);
        const body=await page.locator('main').innerText();
        assert.doesNotMatch(body,/(?:Anthony Edwards[’'s ]{0,3}(?:\s+)?(?:official|personal) DJ|(?:official|personal) DJ (?:for|of) Anthony Edwards)/i,'unsupported personal/official DJ claim');
        if (path==='/sports') assert.match(body,/Minnesota Wild/i);
      });
    }
    if(!onlyFixture) await check(`${width}px homepage: three original arena cuts and motion controls`,async()=>{
      await land(page,'/');
      const hero=page.getByRole('region',{name:'DJ YS performance films'});
      await hero.waitFor({state:'visible'});
      const moments=hero.getByRole('group',{name:'Moments in this scene'});
      assert.equal(await moments.getByRole('button').count(),3);
      if(reduce) {
        const toggle=hero.getByRole('button',{name:'Motion disabled by your preferences'});
        assert.ok(await toggle.isDisabled());
        assert.equal(await hero.locator('video').count(),0);
      } else {
        const first=moments.getByRole('button').first();
        await first.click();
        assert.equal(await first.getAttribute('aria-pressed'),'true');
        assert.ok(await hero.getByRole('button',{name:'Play scene motion'}).isVisible());
      }
    });
    if(width===375 && !onlyFixture) await check('375px keyboard: open menu, Escape restores focus',async()=>{
      await land(page,'/');
      const toggle=page.locator('button[aria-controls="nm-nav"]');
      await toggle.focus();
      await page.keyboard.press('Enter');
      assert.equal(await toggle.getAttribute('aria-expanded'),'true');
      await page.keyboard.press('Escape');
      assert.equal(await toggle.getAttribute('aria-expanded'),'false');
      assert.equal(await toggle.evaluate(el=>document.activeElement===el),true);
    });
    if(width===375 && !onlyFixture) await check('375px sports booking deep-link keeps the selected event editable',async()=>{
      await land(page,'/booking?event=sports');
      const selected=page.getByRole('radio',{name:'Sports / Arena',exact:true});
      assert.ok(await selected.isChecked());
      const other=page.getByRole('radio',{name:'Wedding',exact:true});
      await other.check();
      assert.ok(await other.isChecked());
      await noOverflow(page);
    });
    if(width===375 && runFixture) await check('isolated inquiry: consent, error recovery, retry key, non-reservation receipt',async()=>{
      traffic.mode='fixture';
      await land(page,'/booking?event=sports');
      const form=page.locator('form[action="/api/inquiries"]');
      const advance=form.getByRole('button',{name:'Continue',exact:true});
      if(await advance.isVisible()){await advance.click();await advance.click();}
      await form.locator('input[name=firstName]').fill('Fixture');
      await form.locator('input[name=email]').fill('qa-djys@example.invalid');
      const send=form.getByRole('button',{name:'Send inquiry'});
      await send.click();
      await form.getByRole('alert').waitFor({state:'visible'});
      assert.equal(traffic.payloads.length,0);
      await form.locator('input[name=consent]').check();
      await send.click();
      const nonreceiptError=page.getByRole('alert').filter({hasText:'could not confirm receipt'});
      const prematureReceipt=page.getByText('Request received.',{exact:true});
      await nonreceiptError.or(prematureReceipt).first().waitFor({state:'visible',timeout:6000});
      assert.equal(await prematureReceipt.count(),0,'showed a receipt for an invalid 2xx response');
      assert.equal(await form.locator('input[name=email]').inputValue(),'qa-djys@example.invalid');
      await send.click();
      await page.getByRole('alert').filter({hasText:'Test-only temporary outage.'}).waitFor({state:'visible'});
      assert.equal(await form.locator('input[name=email]').inputValue(),'qa-djys@example.invalid');
      await send.click();
      const received=page.getByRole('status').filter({hasText:'Request received.'});
      await received.waitFor({state:'visible'});
      assert.match(await received.innerText(),/not yet reserved/i);
      assert.equal(traffic.payloads.length,3);
      const [first,second,third]=traffic.payloads;
      assert.equal(first.eventType,'Sports / Arena');
      assert.equal(first.consent,true);
      assert.match(first.submissionKey,/^[a-f0-9]{32}$/);
      assert.equal(second.submissionKey,first.submissionKey);
      assert.equal(third.submissionKey,first.submissionKey);
      traffic.mode='deny';
    });
    await context.close();
  }
} finally {
  await browser.close();
  const data=JSON.stringify(evidence,null,2)+'\n';
  if(process.env.DJYS_BROWSER_REPORT)writeFileSync(process.env.DJYS_BROWSER_REPORT,data);
  process.stdout.write(data);
}
if(failure) process.exitCode=1;
