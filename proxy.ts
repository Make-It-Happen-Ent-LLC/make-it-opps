import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createProxy } from "@/lib/clerk-proxy";

export default createProxy({
  env: process.env,
  clerkMiddleware,
  createRouteMatcher,
  next: () => NextResponse.next(),
  unavailable: () => new NextResponse("Authentication is temporarily unavailable.", { status: 503 }),
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
