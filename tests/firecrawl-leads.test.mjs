import test from "node:test";
import assert from "node:assert/strict";
import axios from "axios";
import { leadSearchSchema, searchPublicBusinesses } from "../lib/firecrawl-leads.ts";

test("search accepts a public business query, not emails or URLs", () => {
  assert.equal(leadSearchSchema.safeParse({query:"Wedding planners Minneapolis"}).success, true);
  for (const query of ["a", "person@example.test", "https://example.test"]) {
    assert.equal(leadSearchSchema.safeParse({query}).success, false);
  }
  assert.equal(leadSearchSchema.safeParse({query:"Wedding planners", extra:true}).success, false);
});

test("Firecrawl requests bounded web results and ignores invalid result URLs", async (t) => {
  const oldAdapter = axios.defaults.adapter;
  const oldKey = process.env.FIRECRAWL_API_KEY;
  t.after(() => { axios.defaults.adapter = oldAdapter; if (oldKey === undefined) delete process.env.FIRECRAWL_API_KEY; else process.env.FIRECRAWL_API_KEY = oldKey; });
  process.env.FIRECRAWL_API_KEY = "fixture";
  axios.defaults.adapter = async (config) => {
    assert.equal(config.baseURL, "https://api.firecrawl.dev");
    assert.equal(config.url, "/v2/search");
    assert.equal(config.timeout, 20000);
    const { origin, ...body } = JSON.parse(config.data);
    assert.match(origin, /^js-sdk/);
    assert.deepEqual(body, {query:'Wedding planners Minneapolis event DJ "looking for" OR "need" OR "hiring"',limit:10,sources:[{type:"web"}],timeout:15000});
    return {status:200, statusText:"OK", headers:{}, config, data:{success:true,data:{web:[
      {title:"Example venue",url:"https://example.test/",description:"Public page"},
      {title:"Wedding",url:"https://request.example.test/",description:"Looking for a DJ for our wedding."},
      {title:"Closed",url:"https://closed.example.test/",description:"Not looking for a DJ anymore."},
      {title:"Unsafe",url:"javascript:alert(1)"},
      {title:"Bad",url:"not a url"},
    ]}}};
  };
  assert.deepEqual(await searchPublicBusinesses("Wedding planners Minneapolis"), [
    {title:"Wedding",url:"https://request.example.test/",description:"Looking for a DJ for our wedding.",signal:"possible_request"},
    {title:"Example venue",url:"https://example.test/",description:"Public page",signal:"unconfirmed"},
    {title:"Closed",url:"https://closed.example.test/",description:"Not looking for a DJ anymore.",signal:"unconfirmed"},
  ]);
});

test("search fails closed for missing configuration and provider failures", async (t) => {
  const oldAdapter = axios.defaults.adapter;
  const oldKey = process.env.FIRECRAWL_API_KEY;
  t.after(() => { axios.defaults.adapter = oldAdapter; if (oldKey === undefined) delete process.env.FIRECRAWL_API_KEY; else process.env.FIRECRAWL_API_KEY = oldKey; });
  delete process.env.FIRECRAWL_API_KEY;
  await assert.rejects(searchPublicBusinesses("Event venues"), /not configured/);
  process.env.FIRECRAWL_API_KEY = "fixture";
  axios.defaults.adapter = async () => { throw new Error("provider details"); };
  await assert.rejects(searchPublicBusinesses("Event venues"), /temporarily unavailable/);
  axios.defaults.adapter = async (config) => ({status:200, statusText:"OK", headers:{}, config, data:{success:true,data:{web:[{url:42}]}}});
  await assert.rejects(searchPublicBusinesses("Event venues"), /invalid response/);
});
