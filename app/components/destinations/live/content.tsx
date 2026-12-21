import type { Metadata } from "next";
import { SiteHeader } from "@/app/components/SiteHeader";
import { SiteFooter } from "@/app/components/SiteFooter";
import { DestinationBooking } from "@/app/components/DestinationBooking";
import { VerticalEditorial } from "@/app/components/VerticalEditorial";
import { publishedBlogs } from "@/lib/neon-site-editor";
import { LiveStory } from "./live-story";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "DJ YS Live",
  description: "Artist support, opening sets, and late nights with DJ YS.",
  robots: { index: false, follow: false },
};
export default async function LivePreview() {

  const posts = await publishedBlogs("live", 3);
  return <div className="public-site mih-standard">
    <a className="skip-link" href="#main">Skip to content</a>
    <SiteHeader activePath="/live" bookingAnchor="#booking-dates" />
    <main id="main"><LiveStory /><VerticalEditorial category="live" posts={posts} /><DestinationBooking variant="live" /></main>
    <SiteFooter />
  </div>;
}
