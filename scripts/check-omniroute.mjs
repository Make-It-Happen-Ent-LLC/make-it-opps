import { pathToFileURL } from "node:url";

/** Safe, read-only OmniRoute readiness probe for DJ YS Eve. No secrets logged. */
export function loadConfig(env = process.env) {
  const baseURL = (env.OMNIROUTE_BASE_URL || "").trim().replace(/\/+$/, "");
  const key = (env.OMNIROUTE_API_KEY || "").trim();
  const model = (env.OMNIROUTE_MODEL || "").trim();
  if (!baseURL || !key || !model) throw new Error("Missing OmniRoute endpoint, API key or model");
  let url;
  try { url = new URL(baseURL); } catch { throw new Error("Invalid OmniRoute URL"); }
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash ||
      !url.pathname.endsWith("/v1")) throw new Error("OmniRoute requires a clean HTTPS /v1 URL");
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,127}$/.test(model)) throw new Error("Invalid OmniRoute model");
  return { baseURL, key, model };
}

export async function checkOmniRoute({
  config = loadConfig(), fetchImpl = fetch, timeoutMs = 20000,
} = {}) {
  const headers = { Authorization: "Bearer " + config.key, "Content-Type": "application/json" };
  const request = async (path, init = {}) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const r = await fetchImpl(config.baseURL + path, {
        ...init, headers, signal: controller.signal, redirect: "error",
      });
      if (!r.ok) throw new Error(path + " returned HTTP " + r.status);
      return r;
    } catch (e) {
      if (e?.name === "AbortError") throw new Error(path + " request timed out");
      throw e;
    } finally { clearTimeout(timer); }
  };
  const json = async (path, init) => {
    const r = await request(path, init);
    try { return await r.json(); }
    catch { throw new Error(path + " returned invalid JSON"); }
  };
  const models = await json("/models", { method: "GET" });
  if (!Array.isArray(models?.data)) throw new Error("Invalid OmniRoute models response");
  const complete = body => json("/chat/completions", {
    method: "POST", body: JSON.stringify({ model: config.model, ...body }),
  });
  const messages = [{ role: "user", content: "Respond READY." }];
  const completion = await complete({ messages, stream: false, max_tokens: 48 });
  if (!completion?.choices?.[0]?.message?.content?.trim()) throw new Error("Model returned no completion");
  const tool = await complete({
    messages: [{ role: "user", content: "Call diagnostic_ping with value ok, not prose." }],
    tools: [{ type: "function", function: {
      name: "diagnostic_ping", description: "Tool-use test, no side effects",
      parameters: { type: "object", properties: { value: { type: "string" } }, required: ["value"] },
    } }],
    tool_choice: "required", stream: false, max_tokens: 128,
  });
  const call = tool?.choices?.[0]?.message?.tool_calls?.find(
    x => x.type === "function" && x.function?.name === "diagnostic_ping");
  if (!call) throw new Error("Model did not produce a required function tool call");
  let args;
  try { args = JSON.parse(call.function.arguments); }
  catch { throw new Error("Model returned invalid tool arguments"); }
  if (args?.value !== "ok") throw new Error("Model returned incorrect tool arguments");
  const stream = await request("/chat/completions", {
    method: "POST", body: JSON.stringify({ model: config.model, messages, stream: true, max_tokens: 48 }),
  });
  if (!stream.headers.get("content-type")?.includes("text/event-stream")) {
    throw new Error("Provider does not support SSE streaming");
  }
  const reader = stream.body?.getReader();
  if (!reader) throw new Error("Empty SSE stream");
  let buffer = "";
  const deadline = Date.now() + timeoutMs;
  try {
    while (buffer.length < 16384) {
      const remaining = deadline - Date.now();
      if (remaining <= 0) throw new Error("SSE stream timed out");
      let timer;
      const next = await Promise.race([
        reader.read(), new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error("SSE stream timed out")), remaining);
        }),
      ]).finally(() => clearTimeout(timer));
      if (next.done) break;
      buffer += new TextDecoder().decode(next.value);
      if (/(?:^|\n)data:\s*\S/.test(buffer)) break;
    }
  } finally { await reader.cancel().catch(() => {}); }
  if (!/(?:^|\n)data:\s*\S/.test(buffer)) throw new Error("No SSE data frame");
  return { ok: true, model: config.model, models: models.data.length,
    completion: "passed", toolCalling: "passed", streaming: "passed" };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  checkOmniRoute().then(
    result => console.log(JSON.stringify(result)),
    error => { console.error("OMNIROUTE_PREFLIGHT_FAILED: " + error.message); process.exitCode = 1; },
  );
}
