import { defineAgent } from "eve";
import { createOmniRouteModel, resolveOmniRouteConfig } from "../../lib/omniroute-model";

const omni = resolveOmniRouteConfig();

export default defineAgent({
  description: "DJ YS customer event concierge using approved private Neon inquiry tools.",
  tool: false,
  defaultTools: false,
  model: createOmniRouteModel(omni),
  modelContextWindowTokens: omni.contextTokens,
  limits: {
    sessionTimeoutMs: 30 * 60 * 1000,
    sessionUsage: ({ window }) =>
      window.inputTokens - window.cacheReadTokens >= 50000 ||
      window.outputTokens >= 8000,
  },
});
