import { defineAgent } from "eve";

export default defineAgent({
  description: "DJ YS staff preview: inspect authorized sales inquiries and suggest next steps without changing CRM records.",
  tool: false,
  defaultTools: false,
  // Eve resolves provider/model slugs through Vercel AI Gateway (project OIDC on Vercel).
  model: "openai/gpt-5.4-mini",
  limits: {
    sessionTimeoutMs: 20 * 60 * 1000,
    sessionUsage: ({ window }) =>
      window.inputTokens - window.cacheReadTokens >= 20000 ||
      window.outputTokens >= 4000,
  },
});
