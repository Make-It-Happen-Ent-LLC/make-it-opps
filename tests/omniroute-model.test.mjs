import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolveOmniRouteConfig, createOmniRouteModel } from "../lib/omniroute-model.ts";

const valid = {
  OMNIROUTE_BASE_URL: "https://ai.example.com/v1",
  OMNIROUTE_API_KEY: "example-secret-not-real",
  OMNIROUTE_MODEL: "example/tool-capable",
  OMNIROUTE_CONTEXT_TOKENS: "65536",
  NODE_ENV: "production",
};
test("OmniRoute explicit HTTPS config creates an AI SDK model with configured ID",()=>{
  const cfg=resolveOmniRouteConfig(valid);
  assert.equal(cfg.baseURL,"https://ai.example.com/v1");
  assert.equal(cfg.contextTokens,65536);
  const model=createOmniRouteModel(cfg);
  assert.equal(model.modelId,"example/tool-capable");
});
test("OmniRoute fails closed on missing base URL, key, model and unsafe URLs",()=>{
 for(const missing of ["OMNIROUTE_BASE_URL","OMNIROUTE_API_KEY","OMNIROUTE_MODEL"]){
  assert.throws(()=>resolveOmniRouteConfig({...valid,[missing]:""}));
 }
 for(const url of [
  "http://ai.example.com/v1","https://user:pass@ai.example.com/v1",
  "https://ai.example.com/v1?token=fake","https://ai.example.com/v1#fragment",
  "http://100.100.100.100:3000/v1","http://localhost:11434/v1",
  "https://127.0.0.1/v1","https://router.local/v1",
 ]){
  assert.throws(()=>resolveOmniRouteConfig({...valid,OMNIROUTE_BASE_URL:url}),url);
 }
});
test("OmniRoute normalizes /v1 and rejects unbounded context limits",()=>{
 assert.equal(resolveOmniRouteConfig({...valid,OMNIROUTE_BASE_URL:"https://ai.example.com/v1/"}).baseURL,
   "https://ai.example.com/v1");
 for(const n of ["NaN","0","10000000","100","1000.5"])
  assert.throws(()=>resolveOmniRouteConfig({...valid,OMNIROUTE_CONTEXT_TOKENS:n}));
});
test("Provider is server side only and does not fall back to billed Vercel gateway",()=>{
  const source=readFileSync(new URL("../lib/omniroute-model.ts",import.meta.url),"utf8");
  assert.match(source,/createOpenAICompatible/);
  assert.doesNotMatch(source,/model:\s*["']openai\//);
  assert.doesNotMatch(source,/NEXT_PUBLIC_/);
});
test("Both official Eve agents use OmniRoute with resource limits and no Gateway provider fallback",()=>{
  for(const agent of ["customer","operations"]){
    const source=readFileSync(new URL(`../agents/${agent}/agent.ts`,import.meta.url),"utf8");
    assert.match(source,/resolveOmniRouteConfig/);
    assert.match(source,/createOmniRouteModel/);
    assert.match(source,/modelContextWindowTokens/);
    assert.match(source,/sessionUsage/);
    assert.match(source,/defaultTools:\s*false/);
    assert.doesNotMatch(source,/openai\/gpt|anthropic\/|model:\s*['"]/);
  }
});
