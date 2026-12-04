import Link from 'next/link';
import type { Metadata } from 'next';
import { requireAdminPage } from '@/lib/admin-auth';
import { AdminCommandCenter } from '@/app/components/admin/AdminCommandCenter';
import { siteEditorEnabled } from '@/lib/site-editor-contract';
import { EveLauncher } from '@/app/components/eve/EveLauncher';
import { staffEvePreviewEnabled } from '@/lib/staff-eve-preview';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'DJ YS Operating System', robots: { index: false, follow: false, nocache: true } };

export default async function AdminPage() {
  const user = await requireAdminPage('/admin');
  return <>{user.role === "owner" && siteEditorEnabled() && <Link href="/admin/site-editor" className="djys-site-editor-nav">Edit the website</Link>}<AdminCommandCenter view="overview" user={user} /><EveLauncher channel="operations" enabled={staffEvePreviewEnabled()} /></>;
}
