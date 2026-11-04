import { resolveOmniRouteConfig } from "../lib/omniroute-model.ts";
import { runOmniRoutePreflight } from "../lib/omniroute-preflight.ts";

try {
  const config = resolveOmniRouteConfig();
  const result = await runOmniRoutePreflight(config);
  console.log(JSON.stringify({ ok: true, ...result }));
} catch (error) {
  // Do not emit network URLs, API keys, provider responses, or session data.
  const message = error instanceof Error ? error.message : "OmniRoute check failed.";
  console.error(message.replace(/Bearer\s+\S+/gi, "Bearer [REDACTED]"));
  process.exitCode = 1;
}
