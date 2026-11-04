import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdminPage } from '@/lib/admin-auth';
import { RetellPreviewWidget } from '@/app/components/retell/RetellPreviewWidget';
import { getRetellPreviewConfig, isRetellPreviewEnvironment } from '@/lib/retell-preview';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'DJ YS Concierge | Preview-only QA', robots: { index: false, follow: false } };

export default async function RetellPreviewPage() {
  // Runtime hard stop: never expose Retell preview route in production.
  if (!isRetellPreviewEnvironment(process.env)) notFound();
  // A protected Vercel preview alone does not establish Clerk staff identity.
  // Require an exact-subject authorized DJ YS owner/staff account before rendering.
  await requireAdminPage('/retell-preview');
  const config = getRetellPreviewConfig(process.env);

  return (
    <main style={{ maxWidth: '52rem', margin: '0 auto', padding: '4rem 1.5rem', lineHeight: 1.6 }}>
      <p style={{ textTransform: 'uppercase', letterSpacing: '.15em', fontSize: '.8rem' }}>Internal preview · not public</p>
      <h1>DJ YS Concierge — Retell evaluation</h1>
      <p>Test customer questions, wedding and corporate lead qualification, and handoff to the existing DJ YS booking form. No availability or booking is confirmed through this assistant.</p>
      <p role="status">{config ? `Widget configured: ${config.mode} mode. Complete live provider, security and cross-session tests before launch.` : 'Retell is disabled or incomplete. Add preview-only public key(s) and agent ID(s), then explicitly enable the preview toggle.'}</p>
      <p><Link href="/booking">Go to the existing booking form</Link></p>
      <p style={{ fontSize: '.9rem' }}>Retell chat history may be kept in your browser. Do not enter payment card details, passwords or sensitive information during evaluation.</p>
      <RetellPreviewWidget />
    </main>
  );
}
