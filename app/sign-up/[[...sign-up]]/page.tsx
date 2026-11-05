import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/app/components/auth/AuthShell";
import { djysClerkAppearance } from "@/app/components/auth/clerk-appearance";

export const metadata: Metadata = {
  title: "Create account | DJ YS by Make It Happen Entertainment",
  robots: { index: false, follow: false, nocache: true },
};

export default function SignUpPage() {
  return (
    <AuthShell mode="sign-up">
      {!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <div className="djys-auth-loading" role="status">Sign-in is temporarily unavailable. Please try again soon.</div> : <Suspense fallback={<div className="djys-auth-loading" role="status">Loading secure registration…</div>}>
        <SignUp appearance={djysClerkAppearance} fallbackRedirectUrl="/account" />
      </Suspense>}
    </AuthShell>
  );
}
