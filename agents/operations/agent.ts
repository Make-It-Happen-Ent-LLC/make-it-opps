import { defineAgent } from "eve";
import { createOmniRouteModel, resolveOmniRouteConfig } from "../../lib/omniroute-model";

const omni = resolveOmniRouteConfig();

export default defineAgent({
  description: "DJ YS verified back-office assistant executing authorized and audited CRM tasks.",
  tool: false,
  defaultTools: false,
  model: createOmniRouteModel(omni),
  modelContextWindowTokens: omni.contextTokens,
  limits: {
    sessionTimeoutMs: 60 * 60 * 1000,
    sessionUsage: ({ window }) =>
      window.inputTokens - window.cacheReadTokens >= 100000 ||
      window.outputTokens >= 16000,
  },
});
