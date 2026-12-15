import { notFound, permanentRedirect } from 'next/navigation';
import { legacyReviewHref } from '@/lib/review-navigation';
import { roomAssistHref } from '@/lib/rooms-booking';

type Props = {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<{ room?: string | string[] }>;
};

export default async function LegacyRooms({ params, searchParams }: Props) {
  const slug = (await params).slug?.join('/') ?? '';
  const destination = legacyReviewHref(slug);
  if (!destination) notFound();
  permanentRedirect(slug === 'assist' ? roomAssistHref((await searchParams).room) : destination);
}
