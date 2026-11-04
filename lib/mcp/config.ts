import { McpHttpError, type McpBindings, type McpConfig } from "./types";

const LOCAL_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]"]);

function normalizeResourceUrl(value: string): URL {
  let resourceUrl: URL;
  try {
    resourceUrl = new URL(value);
  } catch {
    throw new McpHttpError(503, -32603, "MCP_CONFIG_INVALID", "MCP is not configured.");
  }

  if (resourceUrl.username || resourceUrl.password || resourceUrl.search || resourceUrl.hash) {
    throw new McpHttpError(503, -32603, "MCP_CONFIG_INVALID", "MCP is not configured.");
  }
  if (resourceUrl.protocol !== "https:" && !LOCAL_HOSTS.has(resourceUrl.hostname)) {
    throw new McpHttpError(503, -32603, "MCP_CONFIG_INVALID", "MCP is not configured.");
  }
  resourceUrl.pathname = resourceUrl.pathname.replace(/\/+$/, "") || "/api/mcp";
  return resourceUrl;
}

function parseAllowedOrigins(value: string | undefined, resourceUrl: URL): ReadonlySet<string> {
  const allowed = new Set<string>([resourceUrl.origin]);
  for (const entry of (value ?? "").split(",")) {
    const candidate = entry.trim();
    if (!candidate) continue;
    try {
      const parsed = new URL(candidate);
      if (parsed.origin !== candidate.replace(/\/$/, "")) continue;
      if (parsed.protocol === "https:" || LOCAL_HOSTS.has(parsed.hostname)) {
        allowed.add(parsed.origin);
      }
    } catch {
      // Invalid optional entries are ignored; the configured resource origin remains allowed.
    }
  }
  return allowed;
}

export function getMcpConfig(bindings: McpBindings): McpConfig {
  if (!bindings.DB) {
    throw new McpHttpError(503, -32603, "MCP_DATABASE_UNAVAILABLE", "MCP is unavailable.");
  }
  if (!bindings.MCP_TOKEN_PEPPER || bindings.MCP_TOKEN_PEPPER.length < 32) {
    throw new McpHttpError(503, -32603, "MCP_CONFIG_INVALID", "MCP is not configured.");
  }
  if (!bindings.MCP_RESOURCE_URL) {
    throw new McpHttpError(503, -32603, "MCP_CONFIG_INVALID", "MCP is not configured.");
  }

  const resourceUrl = normalizeResourceUrl(bindings.MCP_RESOURCE_URL);
  return {
    db: bindings.DB,
    tokenPepper: bindings.MCP_TOKEN_PEPPER,
    resourceUrl,
    allowedOrigins: parseAllowedOrigins(bindings.MCP_ALLOWED_ORIGINS, resourceUrl),
  };
}

export function requestTargetsConfiguredResource(request: Request, config: McpConfig): boolean {
  const requestUrl = new URL(request.url);
  const requestPath = requestUrl.pathname.replace(/\/+$/, "") || "/";
  return requestUrl.origin === config.resourceUrl.origin && requestPath === config.resourceUrl.pathname;
}

export function validateMcpOrigin(request: Request, config: McpConfig): void {
  const origin = request.headers.get("origin");
  if (origin && !config.allowedOrigins.has(origin)) {
    throw new McpHttpError(403, -32003, "ORIGIN_FORBIDDEN", "Origin is not permitted.");
  }
}
