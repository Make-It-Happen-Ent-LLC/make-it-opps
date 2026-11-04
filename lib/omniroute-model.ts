import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

export type OmniRouteConfig = {
  baseURL: string;
  apiKey: string;
  model: string;
  contextTokens: number;
};

type Env = Record<string,string|undefined>;

/**
 * Eve's model must always use DJ YS's explicit OmniRoute gateway, never a
 * fallback provider that can charge another account or expose customer data.
 */
export function resolveOmniRouteConfig(env: Env = process.env): OmniRouteConfig {
  const inputURL = (env.OMNIROUTE_BASE_URL ?? "").trim();
  const apiKey = (env.OMNIROUTE_API_KEY ?? "").trim();
  const model = (env.OMNIROUTE_MODEL ?? "").trim();

  if (!inputURL || !apiKey || !model) {
    throw new Error("OmniRoute model configuration is missing: OMNIROUTE_BASE_URL, OMNIROUTE_API_KEY and OMNIROUTE_MODEL are required.");
  }
  if (!/^[a-zA-Z0-9][a-zA-Z0-9:._\-/]{0,127}$/.test(model)) {
    throw new Error("OmniRoute model ID contains invalid characters.");
  }
  let url: URL;
  try { url = new URL(inputURL); }
  catch { throw new Error("OmniRoute base URL is invalid."); }

  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  const loopback = host === "localhost" || host === "127.0.0.1" || host === "[::1]";
  const localDev = env.NODE_ENV === "development" && env.DJYS_OMNI_LOCAL_DEV === "true";
  if ((url.protocol !== "https:" && !(localDev && loopback && url.protocol === "http:")) ||
      url.username || url.password || url.search || url.hash ||
      !url.hostname ||
      (/(^|\.)(local|internal|localhost)$/.test(host) && !localDev) ||
      (/^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[78]\d|9\d|1[01]\d|12[0-7])\.)/.test(host) && !localDev)) {
    throw new Error("OmniRoute requires a clean, reachable HTTPS /v1 endpoint; local/private addresses are not valid in hosted Preview.");
  }
  if (!url.pathname.replace(/\/+$/,"").endsWith("/v1")) {
    throw new Error("OmniRoute URL must end with /v1 (OpenAI-compatible API).");
  }
  const contextTokens = env.OMNIROUTE_CONTEXT_TOKENS === undefined
    ? 32768 : Number(env.OMNIROUTE_CONTEXT_TOKENS);
  if (!Number.isSafeInteger(contextTokens) || contextTokens < 8192 || contextTokens > 262144) {
    throw new Error("OMNIROUTE_CONTEXT_TOKENS must be an integer between 8192 and 262144.");
  }
  return {
    baseURL: url.toString().replace(/\/+$/,""),
    apiKey, model, contextTokens,
  };
}

export function createOmniRouteModel(config: OmniRouteConfig) {
  const gateway = createOpenAICompatible({
    name: "omniroute",
    baseURL: config.baseURL,
    apiKey: config.apiKey,
    includeUsage: true,
  });
  return gateway(config.model);
}
