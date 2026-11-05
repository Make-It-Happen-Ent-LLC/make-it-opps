import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

/**
 * When Clerk keys are missing (a misconfigured deployment) `clerkMiddleware()` throws on every
 * request and takes the public site down. Public pages must stay up, so without keys we pass
 * requests through. This is safe: access to private data is enforced server-side by
 * `getChatGPTUser()`, which returns null (denied) whenever Clerk is not configured.
 */
const clerkConfigured = Boolean(process.env.CLERK_SECRET_KEY && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export default clerkConfigured ? clerkMiddleware() : () => NextResponse.next();

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
