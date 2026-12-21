import { createHash, timingSafeEqual } from "node:crypto";

/** Compare fixed-size digests so length differences do not bypass constant-time comparison. */
export function matchesSecret(actual: string | null, expected: string | undefined): boolean {
  if (!actual || !expected) return false;
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(actual), digest(expected));
}
