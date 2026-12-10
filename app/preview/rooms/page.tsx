import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Rooms } from "./rooms";
import { legacyReviewHref } from '@/lib/review-navigation';
import { roomsPreviewEnabled } from "@/lib/rooms-booking";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "DJ YS | The Rooms", robots:{index:false,follow:false} };
export default function MotionPreview(){
  if (!roomsPreviewEnabled(process.env.VERCEL_ENV, process.env.NODE_ENV)) notFound();
  const destination = legacyReviewHref("", process.env.VERCEL_ENV, process.env.VERCEL_GIT_COMMIT_REF);
  if (destination) redirect(destination);
  return <Rooms />;
}
