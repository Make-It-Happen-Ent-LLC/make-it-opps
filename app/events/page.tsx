import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FunnelFrontDoor } from '../components/FunnelFrontDoor';
import { isPublicRetellEnabled } from '@/lib/retell-public';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Wedding & Corporate Events | Make It Happen Entertainment', robots: { index: false, follow: false } };
export default function EventsFunnel() {
  if (process.env.VERCEL_ENV !== 'preview' && process.env.NODE_ENV !== 'development') notFound();
  return <FunnelFrontDoor conciergeEnabled={isPublicRetellEnabled(process.env)} />;
}
