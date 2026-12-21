import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { legacyReviewHref, reviewRoutes } from "../lib/review-navigation.ts";
test("legacy URLs resolve to canonical destinations", () => {
 for (const [key, slug] of Object.entries(reviewRoutes)) assert.equal(legacyReviewHref(slug), "/" + key);
 assert.equal(legacyReviewHref("corporate/delta"), "/corporate-events#delta");
 assert.equal(legacyReviewHref(""), "/#experiences");
 assert.equal(legacyReviewHref("assist"), "/rooms/assist");
 assert.equal(legacyReviewHref("__proto__"), null);
 const page = readFileSync(new URL('../app/[...slug]/page.tsx', import.meta.url), 'utf8');
 assert.match(page, /Object\.hasOwn\(reviewPages, key\)/);
 assert.doesNotMatch(page, /isIntegratedReview|isCanonicalReviewPage/);
});
