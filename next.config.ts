import type { NextConfig } from "next";
import { withEve } from "eve/next";
import { publicMediaRewrites } from "./lib/public-media.mjs";
import { isPrivatePreview } from "./lib/public-seo";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  turbopack: { resolveAlias: { "cloudflare:workers": "./lib/runtime/cloudflare-node.ts" } },
  async headers() {
    const rules = isPrivatePreview() ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }] : [];
    // CLI builds can supply the exact source SHA when Vercel Git metadata is unavailable.
    const release = process.env.VERCEL_GIT_COMMIT_SHA || process.env.DJYS_RELEASE_COMMIT;
    if (release && /^[a-f0-9]{40}$/.test(release)) {
      rules.push({ source: "/", headers: [{ key: "X-DJYS-Release", value: release }] });
    }
    return rules;
  },
  async rewrites() {
    // Preserve canonical media and social image paths; never rewrite private keys.
    return { beforeFiles: publicMediaRewrites(process.env.DJYS_PUBLIC_MEDIA_ORIGIN), afterFiles: [], fallback: [] };
  },
  async redirects() {
    return [{ source: '/explore', destination: '/#rooms', permanent: true }];
  },
};

// Eve services are gated until the preview has signed JWT auth, a configured
// model, and complete owner/browser verification. The main site still builds
// and deploys independently without starting an unauthenticated agent.
const hostedEvePreview = process.env.VERCEL_ENV === "preview" && (
  process.env.DJYS_EVE_CUSTOMER_PREVIEW === "true" ||
  process.env.DJYS_EVE_STAFF_PREVIEW === "true"
);
export default hostedEvePreview ? withEve(nextConfig) : nextConfig;
