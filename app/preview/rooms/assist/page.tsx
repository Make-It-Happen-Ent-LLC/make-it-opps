import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { roomIdSchema, roomsPreviewEnabled } from '@/lib/rooms-booking';
import { RoomsBookingAssist } from './room-booking-assist';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Find your booking | DJ YS', robots: { index: false, follow: false } };

export default async function RoomsAssistPage({ searchParams }: { searchParams: Promise<{ room?: string | string[] }> }) {
  if (!roomsPreviewEnabled(process.env.VERCEL_ENV, process.env.NODE_ENV)) notFound();
  const room = roomIdSchema.safeParse((await searchParams).room);
  return <RoomsBookingAssist room={room.success ? room.data : null} />;
}
