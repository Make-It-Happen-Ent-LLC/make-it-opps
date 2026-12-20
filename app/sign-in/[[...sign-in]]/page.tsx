import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/app/components/auth/AuthShell";
import { SignInForm } from "@/app/components/auth/SignInForm";
import { safeAuthReturnPath } from "@/lib/auth-redirect";

export const metadata: Metadata = {
  title: "Sign in | DJ YS by Make It Happen Entertainment",
  robots: { index: false, follow: false, nocache: true },
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_url?: string }>;
}) {
  const fallbackRedirectUrl = "/account";
  const params = await searchParams;
  const returnTo = safeAuthReturnPath(params.redirect_url ?? fallbackRedirectUrl);

  return (
    <AuthShell mode="sign-in">
      <Suspense fallback={<div className="djys-auth-loading" role="status">Loading secure sign-in…</div>}>
        {/* fallbackRedirectUrl="/account" */}
        <SignInForm returnTo={returnTo === "/" ? fallbackRedirectUrl : returnTo} />
      </Suspense>
    </AuthShell>
  );
}
