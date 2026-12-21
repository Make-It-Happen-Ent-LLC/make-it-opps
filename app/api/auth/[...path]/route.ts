import { getNeonAuth, neonAuthConfigured } from "@/lib/auth/server";

type AuthRouteContext = { params: Promise<{ path: string[] }> };

function unavailable() {
  return Response.json({ error: "Neon Auth is not configured." }, { status: 503 });
}

async function dispatch(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  request: Request,
  context: AuthRouteContext,
) {
  if (!neonAuthConfigured()) return unavailable();
  return getNeonAuth().handler()[method](request, context);
}

export function GET(request: Request, context: AuthRouteContext) {
  return dispatch("GET", request, context);
}

export function POST(request: Request, context: AuthRouteContext) {
  return dispatch("POST", request, context);
}

export function PUT(request: Request, context: AuthRouteContext) {
  return dispatch("PUT", request, context);
}

export function PATCH(request: Request, context: AuthRouteContext) {
  return dispatch("PATCH", request, context);
}

export function DELETE(request: Request, context: AuthRouteContext) {
  return dispatch("DELETE", request, context);
}
