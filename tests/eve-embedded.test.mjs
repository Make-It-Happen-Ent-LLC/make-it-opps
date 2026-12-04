import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = p => readFileSync(new URL(p, import.meta.url), "utf8");

test("customer Eve conversation is integrated into the homepage and service paths", () => {
 const home=read("../app/page.tsx"), publicRoute=read("../app/[...slug]/page.tsx");
 const hero=read("../app/components/MIHReferenceHome.tsx");
 const inline=read("../app/components/eve/EveHeroConcierge.tsx");
 assert.match(home,/evePreview=\{customerEveEnabled\(process\.env, requestHeaders\)\}/);
 assert.match(hero,/<EveHeroConcierge onScene=\{chooseScene\}/);
 assert.match(publicRoute,/customerEveEnabled\(process\.env, await headers\(\)\).*<EveHeroConcierge/);
 assert.match(inline,/@ui-sdk\/react\/button/);
 assert.match(inline,/<EveChatPanel channel="customer"/);
 assert.doesNotMatch(inline,/EveLauncher/);
});
test("back-office Eve launcher is inside the authenticated Admin route",()=>{
 const admin=read("../app/admin/page.tsx");
 assert.match(admin,/requireAdminPage/);
 assert.match(admin,/EveLauncher/);
 assert.match(admin,/channel="operations"/);
 assert.match(admin,/staffEvePreviewEnabled/);
});
test("embedded Eve never fakes chat when runtime is disabled",()=>{
 const launch=read("../app/components/eve/EveLauncher.tsx");
 assert.match(launch,/enabled\s*\?/);
 assert.match(launch,/EveChatPanel/);
 assert.match(launch,/Booking inquiry/);
 assert.match(launch,/not yet available/);
 assert.match(launch,/<Dialog open=\{open\} onOpenChange=\{setOpen\} modal="trap-focus">/);
 assert.match(launch,/<DialogTrigger/);
 assert.match(launch,/<DialogContent/);
 assert.match(launch,/<DialogClose/);
 assert.match(launch,/aria-label/);
 assert.doesNotMatch(launch,/fetch\(['"]\/api\/inquiries/);
});

test("customer hosted preview fails closed and does not submit real inquiries", async()=>{
 const {customerEveEnabled}=await import("../lib/customer-eve-preview.ts");
 const fake={
   VERCEL_ENV:'preview', DJYS_EVE_CUSTOMER_PREVIEW:'true', VERCEL_OIDC_TOKEN:'fake-test',
   DATABASE_URL:'postgresql://example.invalid/test',
   DJYS_EVE_SESSION_SECRET:'x'.repeat(32), RATE_LIMIT_SALT:'s'.repeat(32),
 };
 assert.equal(customerEveEnabled(fake),true);
 assert.equal(customerEveEnabled({...fake,VERCEL_ENV:'production'}),false);
 assert.equal(customerEveEnabled({...fake,VERCEL_OIDC_TOKEN:''}),false);
 const runtimeHeaders=new Headers({'x-vercel-oidc-token':'runtime-readiness-fixture'});
 const runtime={...fake,VERCEL_OIDC_TOKEN:''};
 assert.equal(customerEveEnabled(runtime,runtimeHeaders),true);
 assert.equal(customerEveEnabled({...runtime,VERCEL_ENV:'production'},runtimeHeaders),false);
 assert.equal(customerEveEnabled({...runtime,DJYS_EVE_CUSTOMER_PREVIEW:'false'},runtimeHeaders),false);
 assert.equal(customerEveEnabled({...runtime,DJYS_EVE_SESSION_SECRET:''},runtimeHeaders),false);
 assert.match(read("../app/api/eve/customer-token/route.ts"),/customerEveEnabled\(process\.env, request\.headers\)/);
 assert.match(read("../agents/customer/channels/eve.ts"),/customerEveEnabled\(process\.env, request\.headers\)/);
 const next=read("../next.config.ts");
 assert.match(next,/hostedEvePreview \? withEve\(nextConfig\) : nextConfig/);
 const save=read("../agents/customer/tools/submit_inquiry.ts");
 assert.match(save,/VERCEL_ENV === "preview".*cannot create inquiries/);
});
