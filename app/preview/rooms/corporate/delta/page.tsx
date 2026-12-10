import { notFound, redirect } from "next/navigation";
import { legacyReviewHref } from '@/lib/review-navigation';
import { roomsPreviewEnabled } from "@/lib/rooms-booking";
export const dynamic = "force-dynamic";
export default function LegacyDeltaPreview() {
  if (!roomsPreviewEnabled(process.env.VERCEL_ENV, process.env.NODE_ENV)) notFound();
  redirect(legacyReviewHref("corporate/delta", process.env.VERCEL_ENV, process.env.VERCEL_GIT_COMMIT_REF) ?? "/preview/rooms/corporate#delta");
}
