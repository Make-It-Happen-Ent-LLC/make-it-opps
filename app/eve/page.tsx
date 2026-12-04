import { customerEveEnabled } from "@/lib/customer-eve-preview";
import { headers } from 'next/headers';
import type { Metadata } from "next";
import Link from "next/link";
import { EveChatPanel } from "@/app/components/eve/EveChatPanel";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Eve AI Booking Concierge",
  robots: { index: false, follow: false, nocache: true },
};

export default async function CustomerEvePage() {
  const enabled = customerEveEnabled(process.env, await headers());
  return (
    <main className="djys-workspace">
      <div className="djys-workspace-shell" style={{ maxWidth: 940 }}>
        <header className="djys-workspace-nav">
          <Link href="/" className="djys-workspace-wordmark">
            <strong>DJ <span>YS</span></strong><small>Concierge</small>
          </Link>
          <Link href="/contact" className="text-sm text-primary hover:underline">Booking inquiry</Link>
        </header>
        <section className="djys-workspace-hero">
          <p className="djys-workspace-kicker">DJ YS / AI booking assistant</p>
          <h1 className="djys-workspace-title">Meet <span className="text-primary">Eve.</span></h1>
          <p className="djys-workspace-lead">
            Explore event services, review possible dates, and request a DJ YS booking. An inquiry is not a confirmed reservation.
          </p>
        </section>
        {enabled ? <EveChatPanel channel="customer" /> : (
          <div role="status" className="rounded-xl border border-border bg-card p-7">
            <h2 className="text-xl font-semibold">AI concierge coming online</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Eve&apos;s live agent service is currently disabled while authenticated session access and provider integrations are validated.
            </p>
            <Link href="/contact" className="mt-5 inline-block text-sm font-semibold text-primary underline">Use the booking inquiry form</Link>
          </div>
        )}
      </div>
    </main>
  );
}
