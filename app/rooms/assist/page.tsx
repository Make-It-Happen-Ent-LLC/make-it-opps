import type { Metadata } from 'next';
import { roomIdSchema } from '@/lib/rooms-booking';
import { RoomsBookingAssist } from './room-booking-assist';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Find your booking', robots: { index: false, follow: false } };

export default async function RoomsAssistPage({ searchParams }: { searchParams: Promise<{ room?: string | string[] }> }) {
  const room = roomIdSchema.safeParse((await searchParams).room);
  return <RoomsBookingAssist room={room.success ? room.data : null} />;
}
