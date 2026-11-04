import test from "node:test";
import assert from "node:assert/strict";
import { runOmniRoutePreflight } from "../lib/omniroute-preflight.ts";

const config={
  baseURL:"https://router.example.test/v1",
  apiKey:"not-a-real-key",
  model:"test/tool-model",
  contextTokens:32768,
};
test("OmniRoute preflight performs actual completion and tool-call challenge",async()=>{
 const calls=[];
 const mockFetch=async(url,opts)=>{
  calls.push({url,body:JSON.parse(opts.body),auth:opts.headers.authorization});
  return new Response(JSON.stringify({choices:[{message:calls.length===1?
   {content:"9"}:
   {tool_calls:[{type:"function",function:{name:"lookup_services",arguments:'{"service":"wedding"}'}}]}}]}),{
     headers:{"content-type":"application/json"},status:200,
  });
 };
 const result=await runOmniRoutePreflight(config,mockFetch);
 assert.deepEqual(result,{completion:true,toolCalling:true,model:config.model});
 assert.equal(calls.length,2);
 assert.ok(calls.every(x=>x.url==="https://router.example.test/v1/chat/completions"));
 assert.ok(calls.every(x=>x.auth==="Bearer not-a-real-key"));
 assert.equal(calls[1].body.tools[0].function.name,"lookup_services");
 assert.equal(calls[1].body.tool_choice.function.name,"lookup_services");
});
test("OmniRoute preflight refuses chat-only models and HTTP errors",async()=>{
 const onlyChat=async()=>new Response(JSON.stringify({choices:[{message:{content:"I cannot call tools."}}]}),{status:200});
 await assert.rejects(runOmniRoutePreflight(config,onlyChat),/tool calling/);
 const badAuth=async()=>new Response("no",{status:401});
 await assert.rejects(runOmniRoutePreflight(config,badAuth),/HTTP 401/);
});
