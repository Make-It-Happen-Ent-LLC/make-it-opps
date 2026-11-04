import test from "node:test";
import assert from "node:assert/strict";
import { checkOmniRoute, loadConfig } from "../scripts/check-omniroute.mjs";

const env = {
  OMNIROUTE_BASE_URL: "https://omni.example.test/v1",
  OMNIROUTE_API_KEY: "test-only-key",
  OMNIROUTE_MODEL: "tool-capable",
};
const config = loadConfig(env);
function gateway({ missingTools = false, missingSse = false, unauthorized = false } = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const body = init.body ? JSON.parse(init.body) : {};
    calls.push({ url, body });
    if (unauthorized) return new Response("", { status: 401 });
    if (url.endsWith("/models")) return Response.json({ data: [{ id: config.model }] });
    if (body.stream) return new Response(
      "data: " + JSON.stringify({ choices: [{ delta: { content: "READY" } }] }) + "\n\n",
      { headers: { "content-type": missingSse ? "application/json" : "text/event-stream" } });
    if (body.tools) return Response.json({ choices: [{ message: missingTools
      ? { content: "I cannot call a tool." }
      : { tool_calls: [{ type: "function", function: {
          name: "diagnostic_ping", arguments: JSON.stringify({ value: "ok" }),
        } }] } }] });
    return Response.json({ choices: [{ message: { content: "READY" } }] });
  };
  return { calls, fetchImpl };
}

test("requires a clean HTTPS OmniRoute endpoint, key and model", () => {
  for (const name of Object.keys(env)) assert.throws(() => loadConfig({ ...env, [name]: "" }));
  for (const url of ["http://localhost:20128/v1", "https://user:pass@example.test/v1",
    "https://example.test/v1?secret=1", "https://example.test/admin"]) {
    assert.throws(() => loadConfig({ ...env, OMNIROUTE_BASE_URL: url }));
  }
});

test("preflight verifies model list, real completion shape, tool choice, and SSE", async () => {
  const fake = gateway();
  const result = await checkOmniRoute({ config, fetchImpl: fake.fetchImpl });
  assert.equal(result.ok, true);
  assert.equal(result.streaming, "passed");
  assert.equal(result.toolCalling, "passed");
  assert.equal(fake.calls.length, 4);
  assert.doesNotMatch(JSON.stringify(result), /test-only-key/);
});

test("preflight rejects models without tool calling", async () => {
  await assert.rejects(checkOmniRoute({
    config, fetchImpl: gateway({ missingTools: true }).fetchImpl,
  }), /required function tool call/);
});

test("preflight rejects providers without SSE", async () => {
  await assert.rejects(checkOmniRoute({
    config, fetchImpl: gateway({ missingSse: true }).fetchImpl,
  }), /SSE/);
});

test("preflight rejects unauthorized providers without exposing secrets", async () => {
  await assert.rejects(checkOmniRoute({
    config, fetchImpl: gateway({ unauthorized: true }).fetchImpl,
  }), /HTTP 401/);
});
