import { defineAgent } from "eve";

export default defineAgent({
  description: "DJ YS verified back-office assistant executing authorized and audited CRM tasks.",
  tool: false,
  defaultTools: false,
  model: "google/gemini-2.5-flash-lite",
  modelContextWindowTokens: 32768,
  limits: {
    sessionTimeoutMs: 60 * 60 * 1000,
    sessionUsage: ({ window }) =>
      window.inputTokens - window.cacheReadTokens >= 100000 ||
      window.outputTokens >= 16000,
  },
});
