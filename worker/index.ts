/** Cloudflare Worker entry point for the vinext-starter template. */
import handler from "vinext/server/app-router-entry";
import { handleMcpRequest } from "../lib/mcp/handler";
import { verifyAccessIdentity } from "../lib/access-auth";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  MCP_TOKEN_PEPPER?: string;
  MCP_RESOURCE_URL?: string;
  MCP_ALLOWED_ORIGINS?: string;
  CF_ACCESS_TEAM_DOMAIN?: string;
  CF_ACCESS_AUD?: string;
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/mcp") {
      return handleMcpRequest(request, {
        DB: env.DB,
        MCP_TOKEN_PEPPER: env.MCP_TOKEN_PEPPER,
        MCP_RESOURCE_URL: env.MCP_RESOURCE_URL,
        MCP_ALLOWED_ORIGINS: env.MCP_ALLOWED_ORIGINS,
      });
    }

    // Sites supplies the authenticated ChatGPT identity at its own trusted edge.
    // Standalone Workers must discard caller-supplied identity headers and only
    // recreate them after verifying a Cloudflare Access JWT.
    if (url.hostname.endsWith('.chatgpt.site')) return handler.fetch(request, env, ctx);

    const headers = new Headers(request.headers);
    headers.delete('oai-authenticated-user-email');
    headers.delete('oai-authenticated-user-full-name');
    headers.delete('oai-authenticated-user-full-name-encoding');
    const protectedRoute = /^\/(admin|portal)(\/|$)/.test(url.pathname) ||
      /^\/api\/(admin|portal|files|mcp\/tokens)(\/|$)/.test(url.pathname);
    const assertion = request.headers.get('cf-access-jwt-assertion');
    const accessConfigured = Boolean(env.CF_ACCESS_TEAM_DOMAIN && env.CF_ACCESS_AUD);
    if (protectedRoute && !accessConfigured) {
      return Response.json({ error: 'Cloudflare Access authentication is not configured.' }, { status: 503 });
    }
    if (assertion && accessConfigured) {
      const identity = await verifyAccessIdentity(assertion, env.CF_ACCESS_TEAM_DOMAIN!, env.CF_ACCESS_AUD!);
      if (identity) headers.set('oai-authenticated-user-email', identity.email);
    }
    if (protectedRoute && !headers.has('oai-authenticated-user-email')) {
      return Response.json({ error: 'Verified Cloudflare Access identity required.' }, { status: 401 });
    }
    return handler.fetch(new Request(request, { headers }), env, ctx);
  },
};

export default worker;
