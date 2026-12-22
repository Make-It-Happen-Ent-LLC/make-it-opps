import { NextResponse, type NextRequest } from "next/server";
import { getNeonAuth, neonAuthConfigured } from "@/lib/auth/server";
import { safeAuthReturnPath } from "@/lib/auth-redirect";

export default async function proxy(request: NextRequest) {
  // The scheduled runner authenticates its dedicated bearer secret in the handler.
  if (request.nextUrl.pathname === "/api/admin/automations/run") return NextResponse.next();
  // Public pages stay reachable when Neon Auth is unset, including secret-free builds.
  if (!neonAuthConfigured()) return NextResponse.next();
  const returnTo = safeAuthReturnPath(`${request.nextUrl.pathname}${request.nextUrl.search}`);
  const loginUrl = returnTo === "/" ? "/sign-in" : `/sign-in?redirect_url=${encodeURIComponent(returnTo)}`;
  return getNeonAuth().middleware({ loginUrl })(request);
}

export const config = {
  matcher: [
    "/account",
    "/account/:path*",
    "/admin",
    "/admin/:path*",
    "/portal",
    "/portal/:path*",
    "/api/admin/:path*",
    "/api/portal/:path*",
    "/api/files/:path*",
    "/api/eve/operations-token",
  ],
};
