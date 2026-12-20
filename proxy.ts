import { NextResponse, type NextRequest } from "next/server";
import { getNeonAuth, neonAuthConfigured } from "@/lib/auth/server";

export default async function proxy(request: NextRequest) {
  // Public pages stay reachable when Neon Auth is unset, including secret-free builds.
  if (!neonAuthConfigured()) return NextResponse.next();
  return getNeonAuth().middleware({ loginUrl: "/sign-in" })(request);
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
