import type { NextConfig } from "next";
import { withEve } from "eve/next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  async redirects() {
    return [
      { source: '/corporate', destination: '/corporate-events', permanent: true },
      { source: '/book', destination: '/booking', permanent: true },
    ];
  },
};

// Eve services are gated until the preview has signed JWT auth, a configured
// model, and complete owner/browser verification. The main site still builds
// and deploys independently without starting an unauthenticated agent.
export default process.env.DJYS_EVE_ENABLED === "true" ? withEve(nextConfig) : nextConfig;
