import type { Metadata } from "next";
import Link from "next/link";
import { requireChatGPTUser } from "@/app/chatgpt-auth";
import { getAdminUser } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Your account | DJ YS",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AccountPage() {
  const identity = await requireChatGPTUser("/account");
  // Keep identity recovery available even if the migration data store is offline.
  const admin = await getAdminUser().catch(() => null);
  const ownerConfigured = Boolean(process.env.DJYS_BOOTSTRAP_OWNER_SUBJECT?.trim());
  const staffReady = Boolean(admin);
  return (
    <main className="djys-workspace">
      <div className="djys-workspace-shell" style={{ maxWidth: "780px" }}>
        <header className="djys-workspace-nav">
          <Link href="/" className="djys-workspace-wordmark">
            <strong>DJ <span>YS</span></strong>
            <small>Account</small>
          </Link>
          <Link href="/sign-out" className="text-sm text-primary underline-offset-4 hover:underline">Sign out</Link>
        </header>
        <section className="djys-workspace-hero">
          <p className="djys-workspace-kicker">Verified sign-in</p>
          <h1 className="djys-workspace-title">Account <span className="text-primary">connected.</span></h1>
          <p className="djys-workspace-lead">
            You have signed in with Neon Auth. Application privileges are assigned separately and cannot be granted just by verifying an email address.
          </p>
        </section>
        <div className="space-y-5 rounded-xl border border-border bg-card p-6 sm:p-9">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Verified identity</p>
            <p className="mt-2 text-base font-semibold break-all">{identity.email}</p>
            <p className="mt-1 text-sm text-muted-foreground">{identity.displayName}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Neon Auth user ID</p>
            <code className="mt-2 block select-all break-all rounded-lg border border-border bg-background px-4 py-3 text-sm text-primary">{identity.providerSubject}</code>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              This is your verified Neon Auth subject, not a password or API key. It identifies your account for subject-bound access provisioning.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">DJ YS authorization</p>
            <p className="mt-2 text-base font-semibold">
              {admin ? `Active ${admin.role} access` : "Not yet linked to an active DJ YS staff role"}
            </p>
            {!staffReady && (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {ownerConfigured
                  ? "The configured owner identity or an active staff membership must match your verified subject."
                  : "The preview owner account has not yet been bound. The operator must configure DJYS_BOOTSTRAP_OWNER_SUBJECT to the intended owner's verified Neon Auth user ID in the Vercel Preview environment. This is required before the Command Center can be accessed."}
              </p>
            )}
          </div>
          {staffReady ? (
            <Link className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground" href="/admin">
              Open Command Center
            </Link>
          ) : (
            <Link className="inline-flex min-h-11 items-center rounded-lg border border-primary/40 px-5 py-3 text-sm font-semibold text-primary" href="/">
              Return to DJ YS
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
