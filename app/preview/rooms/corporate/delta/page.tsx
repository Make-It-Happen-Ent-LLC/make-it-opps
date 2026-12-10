import { notFound, redirect } from "next/navigation";
import { roomsPreviewEnabled } from "@/lib/rooms-booking";
export const dynamic = "force-dynamic";
export default function LegacyDeltaPreview() {
  if (!roomsPreviewEnabled(process.env.VERCEL_ENV, process.env.NODE_ENV)) notFound();
  redirect("/preview/rooms/corporate#delta");
}
