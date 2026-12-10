import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { issueDJYSEveToken, verifyDJYSEveToken } from "../lib/eve-tokens.ts";

const oldSecret=process.env.DJYS_EVE_SESSION_SECRET;
const secret="test-only-very-long-eve-agent-secret-for-migration-validation-123456";
const restore=()=> {if(oldSecret===undefined) delete process.env.DJYS_EVE_SESSION_SECRET; else process.env.DJYS_EVE_SESSION_SECRET=oldSecret; };

test("Eve tokens are short-lived signed capabilities strictly bound to each Eve channel",async(t)=>{
 process.env.DJYS_EVE_SESSION_SECRET=secret;
 t.after(restore);
 const customer=await issueDJYSEveToken({channel:"customer",subject:"visitor_111",expiresIn:"20m"});
 assert.equal((await verifyDJYSEveToken("Bearer "+customer,"customer"))?.subject,"visitor_111");
 assert.equal(await verifyDJYSEveToken("Bearer "+customer,"operations"),null);
 const operations=await issueDJYSEveToken({channel:"operations",subject:"user_abc123",email:"owner@example.test"});
 const validated=await verifyDJYSEveToken("Bearer "+operations,"operations");
 assert.equal(validated?.email,"owner@example.test");
 assert.equal(validated?.subject,"user_abc123");
 assert.equal(await verifyDJYSEveToken("Bearer "+operations,"customer"),null);
 assert.equal(await verifyDJYSEveToken("Bearer "+operations+"tampered","operations"),null);
 assert.equal(await verifyDJYSEveToken(null,"operations"),null);
});

test("Eve issuance fails closed without a strong signing secret",async()=>{
 process.env.DJYS_EVE_SESSION_SECRET="short";
 try{await assert.rejects(issueDJYSEveToken({channel:"customer",subject:"visitor_1"}),/secret/);}
 finally{restore();}
});

test("Eve customer and operations agents have separate tooling, enforced approvals, and channel auth",()=>{
 const read=(p)=>readFileSync(new URL(p,import.meta.url),"utf8");
 const customer=read("../agents/customer/instructions.md");
 const ops=read("../agents/operations/instructions.md");
 const root=read("../next.config.ts");
 assert.match(root,/withEve/);
 assert.match(customer,/Never guarantee availability, pricing, booking/i);
 assert.match(ops,/approval/i);
 assert.match(read("../agents/customer/agent.ts"), /defaultTools:\s*false/);
 assert.match(read("../agents/operations/agent.ts"), /defaultTools:\s*false/);
 const customerFiles=["browse_packages","check_event_window","submit_inquiry"];
 const opsFiles=["list_leads","create_followup_task","draft_proposal","find_businesses"];
 for(const name of customerFiles){
   const source=read(`../agents/customer/tools/${name}.ts`);
   assert.match(source,/defineTool/);
   assert.doesNotMatch(source,/staffMembers/);
 }
 for(const name of opsFiles){
   const source=read(`../agents/operations/tools/${name}.ts`);
   assert.match(source,/requireEveStaff/);
 }
 assert.match(read("../agents/customer/tools/submit_inquiry.ts"),/approval:\s*always\(\)/);
 assert.match(read("../agents/operations/tools/draft_proposal.ts"),/approval:\s*always\(\)/);
 const opsChannel=read("../agents/operations/channels/eve.ts");
 assert.match(opsChannel,/verifyDJYSEveToken/);
 assert.doesNotMatch(opsChannel,/localDev\(/);
 assert.match(read("../lib/eve-access.ts"),/staffMembers/);
 assert.match(read("../lib/eve-access.ts"),/clerkUserId/);
});
