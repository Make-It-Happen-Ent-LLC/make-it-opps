import { notFound } from 'next/navigation';
import { IdentityRoute, identityMetadata } from '@/app/components/IdentityPages';
import { roomsPreviewEnabled } from '@/lib/rooms-booking';
export const dynamic = 'force-dynamic';
export const metadata = { ...identityMetadata('make-it-happen'), robots: { index: false, follow: false } };
export default function Page() {
  if (!roomsPreviewEnabled(process.env.VERCEL_ENV, process.env.NODE_ENV)) notFound();
  return <IdentityRoute page="make-it-happen" />;
}
