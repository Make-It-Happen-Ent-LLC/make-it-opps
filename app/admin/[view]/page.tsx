import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdminCommandCenter } from '@/app/components/admin/AdminCommandCenter';
import { requireAdminPage } from '@/lib/admin-auth';
import type { AdminView } from '@/lib/domain';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'DJ YS Operating System', robots: { index: false, follow: false, nocache: true } };

const allowed = new Set<AdminView>(['calendar', 'leads', 'reports', 'team', 'bookings', 'proposals', 'clients', 'portal', 'live', 'assets', 'content', 'automations', 'settings']);

export default async function AdminViewPage({ params }: { params: Promise<{ view: string }> }) {
  const { view } = await params;
  if (!allowed.has(view as AdminView)) notFound();
  const user = await requireAdminPage(`/admin/${view}`);
  return <AdminCommandCenter view={view as AdminView} user={user} />;
}
