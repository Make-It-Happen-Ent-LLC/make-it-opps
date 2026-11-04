// Cloudflare bindings are optional at module evaluation time so Next.js can
// build the migration preview without a Worker runtime. Access still fails closed
// when a database or private bucket has not been provisioned.
const env = await import("cloudflare:workers")
  .then((module) => module.env)
  .catch(() => ({}));
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  getMcpConfig,
  hashMcpToken,
  listMcpAccessTokens,
  McpHttpError,
  mintMcpAccessToken,
  consumeMcpRateLimit,
  revokeMcpAccessToken,
  type McpBindings,
} from "@/lib/mcp";

export const dynamic = "force-dynamic";

const tokenCommandSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("mint"),
    staffEmail: z.string().trim().email().max(200),
    label: z.string().trim().min(1).max(120),
    expiresAt: z.string().datetime({ offset: true }),
  }),
  z.object({
    action: z.literal("revoke"),
    tokenId: z.string().uuid(),
  }),
]);

const secureHeaders = {
  "cache-control": "no-store, max-age=0",
  "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
};

function runtimeBindings(): McpBindings {
  const runtime = env as unknown as McpBindings;
  return {
    DB: runtime.DB,
    MCP_TOKEN_PEPPER: runtime.MCP_TOKEN_PEPPER ?? process.env.MCP_TOKEN_PEPPER,
    MCP_RESOURCE_URL: runtime.MCP_RESOURCE_URL ?? process.env.MCP_RESOURCE_URL,
    MCP_ALLOWED_ORIGINS: runtime.MCP_ALLOWED_ORIGINS ?? process.env.MCP_ALLOWED_ORIGINS,
  };
}

function safeJson(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: secureHeaders });
}

function validatePrivateOrigin(request: Request, resourceUrl: URL, requireOrigin: boolean): boolean {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (requireOrigin && !origin) return false;
  if (origin && origin !== resourceUrl.origin) return false;
  return !fetchSite || fetchSite === "same-origin" || fetchSite === "none";
}

async function authorizeProvisioning(request: Request, requireOrigin: boolean) {
  const auth = await requireAdminApi();
  if (auth instanceof Response) {
    return { response: safeJson({ error: "Admin authorization required." }, 401) } as const;
  }
  const config = getMcpConfig(runtimeBindings());
  if (!validatePrivateOrigin(request, config.resourceUrl, requireOrigin)) {
    return { response: safeJson({ error: "Origin is not permitted." }, 403) } as const;
  }
  const subject = await hashMcpToken(
    auth.email.trim().toLowerCase(),
    config.tokenPepper,
    `provisioning:${config.resourceUrl.toString()}`,
  );
  await consumeMcpRateLimit(config.db, `provisioning:${subject}`, "token-admin", 20, 60_000);
  return { auth, config } as const;
}

export async function GET(request: Request) {
  try {
    const context = await authorizeProvisioning(request, false);
    if ("response" in context) return context.response;
    const tokens = await listMcpAccessTokens(context.config, context.auth);
    return safeJson({ tokens });
  } catch (error) {
    if (error instanceof McpHttpError) {
      return safeJson({ error: error.message, code: error.publicCode }, error.status);
    }
    return safeJson({ error: "MCP token administration is temporarily unavailable." }, 503);
  }
}

export async function POST(request: Request) {
  try {
    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
      return safeJson({ error: "Content-Type must be application/json." }, 415);
    }
    const declaredSize = Number(request.headers.get("content-length") ?? "0");
    if (Number.isFinite(declaredSize) && declaredSize > 16 * 1024) {
      return safeJson({ error: "Request body is too large." }, 413);
    }
    const context = await authorizeProvisioning(request, true);
    if ("response" in context) return context.response;
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 16 * 1024) {
      return safeJson({ error: "Request body is too large." }, 413);
    }
    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return safeJson({ error: "Request body is not valid JSON." }, 400);
    }
    const parsed = tokenCommandSchema.safeParse(body);
    if (!parsed.success) return safeJson({ error: "Token command is invalid." }, 400);

    if (parsed.data.action === "mint") {
      const token = await mintMcpAccessToken(context.config, context.auth, parsed.data);
      return safeJson({ token, warning: "Copy this token now. It cannot be retrieved again." }, 201);
    }
    const revoked = await revokeMcpAccessToken(context.config, context.auth, parsed.data.tokenId);
    return safeJson({ revoked });
  } catch (error) {
    if (error instanceof McpHttpError) {
      return safeJson({ error: error.message, code: error.publicCode }, error.status);
    }
    return safeJson({ error: "MCP token administration is temporarily unavailable." }, 503);
  }
}
