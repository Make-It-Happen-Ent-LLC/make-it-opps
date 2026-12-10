import { redirect } from 'next/navigation';
import { legacyReviewHref } from '@/lib/review-navigation';
import ReviewContent from './content';
export { metadata } from './content';
export const dynamic = 'force-dynamic';
export default function LegacyPage() {
  const destination = legacyReviewHref("corporate", process.env.VERCEL_ENV, process.env.VERCEL_GIT_COMMIT_REF);
  if (destination) redirect(destination);
  return <ReviewContent />;
}
