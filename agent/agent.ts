import { defineAgent } from "eve";

// DJ YS dashboard agent (internal). Same shape as production DJ YS Eve
// agents: no default/filesystem tools, only hand-written typed spec tools,
// Gateway model ID string via Vercel project OIDC (no static gateway key).
// Model = Token Pass featured model while team AI Gateway credit balance
// is zero; switch to google/gemini-2.5-flash-lite after a credit top-up.
export default defineAgent({
  tool: false,
  defaultTools: false,
  model: "zai/glm-5.3-flash",
  modelContextWindowTokens: 32768,
});
