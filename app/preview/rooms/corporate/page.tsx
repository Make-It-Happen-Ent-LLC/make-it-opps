import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/app/components/SiteHeader";
import { roomsPreviewEnabled } from "@/lib/rooms-booking";
import { DestinationBooking } from "@/app/components/DestinationBooking";
import { VerticalEditorial } from "@/app/components/VerticalEditorial";
import { publishedBlogs } from "@/lib/neon-site-editor";
import { CorporateCampaign } from "./corporate-campaign";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Corporate Events",
  description: "DJ and emcee for brand activations, live programs, and company events.",
  robots: { index: false, follow: false },
};
export default async function CorporatePreview() {
  if (!roomsPreviewEnabled(process.env.VERCEL_ENV, process.env.NODE_ENV)) notFound();
  const posts = await publishedBlogs("corporate", 3);
  return <div className="public-site mih-standard">
    <a className="skip-link" href="#main">Skip to content</a>
    <SiteHeader activePath="/corporate-events" currentHref="/preview/rooms/corporate" bookingAnchor="#booking-dates" />
    <main id="main"><CorporateCampaign /><VerticalEditorial category="corporate" posts={posts} /><DestinationBooking variant="corporate" /></main>
  </div>;
}
