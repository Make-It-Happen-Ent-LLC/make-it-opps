// Cloudflare bindings are optional at module evaluation time so Next.js can
// build the migration preview without a Worker runtime. Access still fails closed
// when a database or private bucket has not been provisioned.
const env = await import("cloudflare:workers")
  .then((module) => module.env)
  .catch(() => ({}));
import { handleMcpRequest, type McpBindings } from "@/lib/mcp";

export const dynamic = "force-dynamic";

function runtimeBindings(): McpBindings {
  const runtime = env as unknown as McpBindings;
  return {
    DB: runtime.DB,
    MCP_TOKEN_PEPPER: runtime.MCP_TOKEN_PEPPER ?? process.env.MCP_TOKEN_PEPPER,
    MCP_RESOURCE_URL: runtime.MCP_RESOURCE_URL ?? process.env.MCP_RESOURCE_URL,
    MCP_ALLOWED_ORIGINS: runtime.MCP_ALLOWED_ORIGINS ?? process.env.MCP_ALLOWED_ORIGINS,
  };
}

export async function POST(request: Request) {
  return handleMcpRequest(request, runtimeBindings());
}

export async function GET(request: Request) {
  return handleMcpRequest(request, runtimeBindings());
}

export async function DELETE(request: Request) {
  return handleMcpRequest(request, runtimeBindings());
}

export async function OPTIONS(request: Request) {
  return handleMcpRequest(request, runtimeBindings());
}

