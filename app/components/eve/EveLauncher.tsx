"use client";

import dynamic from "next/dynamic";

// Keep the UI SDK dialog, icons and Eve chat runtime out of the shared public bundle:
// the implementation chunk is requested only by pages that actually render the launcher.
const EveLauncherImpl = dynamic(
  () => import("./EveLauncherImpl").then((module) => module.EveLauncherImpl),
  { ssr: false },
);

type Channel = "customer" | "operations";

export function EveLauncher({ channel, enabled }: { channel: Channel; enabled: boolean }) {
  return <EveLauncherImpl channel={channel} enabled={enabled} />;
}
