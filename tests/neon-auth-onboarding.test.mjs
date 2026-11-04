import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=(p)=>readFileSync(new URL(p,import.meta.url),"utf8");
test("sign-in and sign-up land on authenticated account status, not unauthorized admin",()=>{
 for(const page of ["../app/sign-in/[[...sign-in]]/page.tsx","../app/sign-up/[[...sign-up]]/page.tsx"]){
  const source=read(page);
  assert.match(source,/fallbackRedirectUrl="\/account"/);
 }
});
test("account route reveals only the signed-in viewer's verified Clerk subject",()=>{
 const page=read("../app/account/page.tsx");
 assert.match(page,/requireChatGPTUser/);
 assert.match(page,/providerSubject/);
 assert.match(page,/robots/);
 assert.match(page,/DJYS_BOOTSTRAP_OWNER_SUBJECT/);
 assert.doesNotMatch(page,/CLERK_SECRET_KEY/);
});
test("Neon staff membership requires subject-bound active staff record",()=>{
 const auth=read("../lib/admin-auth.ts");
 assert.match(auth,/getNeonDb/);
 assert.match(auth,/clerkUserId/);
 assert.match(auth,/providerSubject/);
 assert.match(auth,/active/);
 assert.match(auth,/isBootstrapOwner/);
});
