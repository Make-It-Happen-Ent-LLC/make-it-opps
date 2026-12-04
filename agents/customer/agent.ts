import { defineAgent } from "eve";

export default defineAgent({
  description: "DJ YS customer event concierge for public event guidance on the protected review site.",
  tool: false,
  defaultTools: false,
  model: "openai/gpt-4.1-mini",
  limits: {
    sessionTimeoutMs: 8 * 60 * 1000,
    sessionUsage: ({ window }) =>
      window.inputTokens - window.cacheReadTokens >= 6500 ||
      window.outputTokens >= 1200,
  },
});
