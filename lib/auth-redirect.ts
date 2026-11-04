const AUTH_PATHS = new Set([
  "/signin-with-chatgpt",
  "/signout-with-chatgpt",
  "/callback",
  "/sign-in",
  "/sign-up",
  "/sign-out",
]);

/** Retains an internal return path, never an external open redirect or auth loop. */
export function safeAuthReturnPath(value: string): string {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/";
  }

  let parsed: URL;
  try {
    parsed = new URL(value, "https://app.local");
  } catch {
    return "/";
  }
  if (parsed.origin !== "https://app.local") {
    return "/";
  }

  const pathname = parsed.pathname.replace(/\/+$/, "") || "/";
  if (
    AUTH_PATHS.has(pathname) ||
    pathname.startsWith("/sign-in/") ||
    pathname.startsWith("/sign-up/") ||
    pathname.startsWith("/sign-out/") ||
    /%2f|%5c/i.test(pathname)
  ) {
    return "/";
  }

  return parsed.pathname + parsed.search + parsed.hash;
}
