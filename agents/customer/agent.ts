import { defineAgent } from "eve";

export default defineAgent({
  description: "DJ YS customer event concierge using approved private Neon inquiry tools.",
  tool: false,
  defaultTools: false,
  model: "google/gemini-2.5-flash-lite",
  modelContextWindowTokens: 32768,
  limits: {
    sessionTimeoutMs: 30 * 60 * 1000,
    sessionUsage: ({ window }) =>
      window.inputTokens - window.cacheReadTokens >= 50000 ||
      window.outputTokens >= 8000,
  },
});
