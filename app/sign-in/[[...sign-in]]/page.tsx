import { ClerkProvider, SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/app/components/auth/AuthShell";
import { djysClerkAppearance } from "@/app/components/auth/clerk-appearance";

export const metadata: Metadata = {
  title: "Sign in | DJ YS by Make It Happen Entertainment",
  robots: { index: false, follow: false, nocache: true },
};

export default function SignInPage() {
  return (
    <ClerkProvider>
      <AuthShell mode="sign-in">
        <Suspense fallback={<div className="djys-auth-loading" role="status">Loading secure sign-in…</div>}>
          <SignIn appearance={djysClerkAppearance} fallbackRedirectUrl="/account" />
        </Suspense>
      </AuthShell>
    </ClerkProvider>
  );
}
