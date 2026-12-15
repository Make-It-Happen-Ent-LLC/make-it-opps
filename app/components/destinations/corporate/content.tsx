import { SiteHeader } from "@/app/components/SiteHeader";
import { DestinationBooking } from "@/app/components/DestinationBooking";
import { VerticalEditorial } from "@/app/components/VerticalEditorial";
import { publishedBlogs } from "@/lib/neon-site-editor";
import { CorporateCampaign } from "./corporate-campaign";
export default async function CorporateDestination() {
  const posts = await publishedBlogs("corporate", 3);
  return <div className="public-site mih-standard">
    <a className="skip-link" href="#main">Skip to content</a>
    <SiteHeader activePath="/corporate-events" bookingAnchor="#booking-dates" />
    <main id="main"><CorporateCampaign /><VerticalEditorial category="corporate" posts={posts} /><DestinationBooking variant="corporate" /></main>
  </div>;
}
