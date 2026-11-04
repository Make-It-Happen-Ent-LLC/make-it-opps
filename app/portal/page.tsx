import type { Metadata } from 'next';
import { requireChatGPTUser } from '@/app/chatgpt-auth';
import { ClientPortal } from '@/app/components/portal/ClientPortal';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'DJ YS Client Portal', robots: { index: false, follow: false, nocache: true } };

export default async function PortalPage() {
  await requireChatGPTUser('/portal');
  return <ClientPortal />;
}
