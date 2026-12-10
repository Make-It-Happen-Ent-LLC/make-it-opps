import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { roomsPreviewEnabled } from "@/lib/rooms-booking";
import { DeltaLayers } from "./delta-layers";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Corporate / Delta field study | DJ YS",
  robots: { index: false, follow: false },
};
export default function DeltaLayerStudy() {
  if (!roomsPreviewEnabled(process.env.VERCEL_ENV, process.env.NODE_ENV)) notFound();
  return <DeltaLayers />;
}
