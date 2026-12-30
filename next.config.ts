import type { NextConfig } from "next";
import { withEve } from "eve/next";

const nextConfig: NextConfig = { reactStrictMode: true };

// Eve dashboard agent is opt-in (same kill-switch pattern as production
// DJ YS repo): DJYS_EVE_ENABLED=true wraps the config and mounts /eve/v1/*.
export default process.env.DJYS_EVE_ENABLED === "true"
  ? withEve(nextConfig)
  : nextConfig;
