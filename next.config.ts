import type { NextConfig } from "next";
import { withEve } from "eve/next";
import { isPrivatePreview } from "./lib/public-seo";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  async headers() {
    return isPrivatePreview() ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }] : [];
  },
  async redirects() {
    return [{ source: '/explore', destination: '/#rooms', permanent: true }];
  },
};

// Eve services are gated until the preview has signed JWT auth, a configured
// model, and complete owner/browser verification. The main site still builds
// and deploys independently without starting an unauthenticated agent.
export default process.env.DJYS_EVE_ENABLED === "true" ? withEve(nextConfig) : nextConfig;
