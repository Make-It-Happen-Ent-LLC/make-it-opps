import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/admin-auth";
import { staffEvePreviewEnabled } from "@/lib/staff-eve-preview";
import { EveChatPanel } from "@/app/components/eve/EveChatPanel";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Eve Back Office | DJ YS",
  robots: { index: false, follow: false, nocache: true },
};

export default async function OperationsEvePage() {
  await requireAdminPage("/admin/eve");
  const enabled = staffEvePreviewEnabled();
  return (
    <main className="djys-workspace">
      <div className="djys-workspace-shell" style={{ maxWidth: 1100 }}>
        <header className="djys-workspace-nav">
          <Link href="/admin" className="djys-workspace-wordmark">
            <strong>DJ <span>YS</span></strong><small>Operations</small>
          </Link>
          <Link href="/admin" className="text-sm text-primary hover:underline">Command Center</Link>
        </header>
        <section className="djys-workspace-hero">
          <p className="djys-workspace-kicker">DJ YS / Authorized operations</p>
          <h1 className="djys-workspace-title">Eve <span className="text-primary">Back Office.</span></h1>
          <p className="djys-workspace-lead">
            Review sales inquiries and plan next steps in the protected staff preview. Eve cannot create tasks, save proposals, or send messages.
          </p>
        </section>
        {enabled ? <EveChatPanel channel="operations" /> : (
          <div role="status" className="rounded-xl border border-border bg-card p-7">
            <h2 className="text-xl font-semibold">Agent execution is held</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Back-office Eve remains disabled until the configured owner login, session-isolation review, agent model connection, and provider smoke tests pass.
            </p>
            <Link href="/admin" className="mt-5 inline-block text-sm font-semibold text-primary underline">Return to Command Center</Link>
          </div>
        )}
      </div>
    </main>
  );
}
