import type { Metadata } from 'next';
import { requireAdminPage } from '@/lib/admin-auth';
import { AdminCommandCenter } from '@/app/components/admin/AdminCommandCenter';
import { EveLauncher } from '@/app/components/eve/EveLauncher';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'DJ YS Operating System', robots: { index: false, follow: false, nocache: true } };

export default async function AdminPage() {
  const user = await requireAdminPage('/admin');
  return <><AdminCommandCenter view="overview" user={user} /><EveLauncher channel="operations" enabled={process.env.DJYS_EVE_ENABLED === 'true'} /></>;
}
