import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/app/components/SiteHeader";
import { roomsPreviewEnabled } from "@/lib/rooms-booking";
import { CorporateCampaign } from "./corporate-campaign";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Corporate Events",
  description: "DJ and emcee for brand activations, live programs, and company events.",
  robots: { index: false, follow: false },
};
export default function CorporatePreview() {
  if (!roomsPreviewEnabled(process.env.VERCEL_ENV, process.env.NODE_ENV)) notFound();
  return <div className="public-site mih-standard">
    <a className="skip-link" href="#main">Skip to content</a>
    <SiteHeader activePath="/corporate-events" currentHref="/preview/rooms/corporate" />
    <main id="main"><CorporateCampaign /></main>
  </div>;
}
