import type { NextConfig } from "next";
import { withEve } from "eve/next";
import { publicMediaRewrites } from "./lib/public-media.mjs";
import { resolveReleaseSha } from "./lib/release-sha.mjs";
import { isPrivatePreview } from "./lib/public-seo";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  async headers() {
    const rules = isPrivatePreview() ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }] : [];
    // Git deploys provide VERCEL_GIT_COMMIT_SHA. CLI builds can set DJYS_RELEASE_COMMIT,
    // bake .release-sha during prebuild, or recover the SHA from a local git checkout.
    const release = resolveReleaseSha();
    if (release) {
      rules.push({ source: "/", headers: [{ key: "X-DJYS-Release", value: release }] });
    }
    return rules;
  },
  async rewrites() {
    // Intercept only the pinned entries before local files, leaving other paths untouched.
    return { beforeFiles: publicMediaRewrites(process.env.DJYS_PUBLIC_MEDIA_ORIGIN), afterFiles: [], fallback: [] };
  },
  async redirects() {
    return [{ source: '/explore', destination: '/#rooms', permanent: true }];
  },
};

// Eve services are gated until the preview has signed JWT auth, a configured
// model, and complete owner/browser verification. The main site still builds
// and deploys independently without starting an unauthenticated agent.
export default process.env.DJYS_EVE_ENABLED === "true" ? withEve(nextConfig) : nextConfig;
