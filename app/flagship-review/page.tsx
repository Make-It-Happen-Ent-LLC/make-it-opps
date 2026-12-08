import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FlagshipReview } from './review-client';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'DJ YS Flagship preview review', robots: { index:false, follow:false } };

export default function FlagshipReviewPage() {
  if (process.env.VERCEL_ENV !== 'preview') notFound();
  return <FlagshipReview />;
}
