import { safeAuthReturnPath } from "./auth-redirect.ts";

/** Both OAuth and passwordless login must return to an internal app page. */
export function alternativeAuthCallback(returnTo: string): string {
  const safe = safeAuthReturnPath(returnTo);
  return safe === "/" ? "/account" : safe;
}
