import assert from "node:assert/strict";
import test from "node:test";
import {isCanonicalReviewPage,legacyReviewHref,reviewBranch,reviewRoutes} from "../lib/review-navigation.ts";
test("one canonical URL for every destination; legacy aliases only in protected integration",()=>{
 for (const [key,slug] of Object.entries(reviewRoutes)) {
  assert.equal(isCanonicalReviewPage(key,"preview",reviewBranch),true);
  assert.equal(legacyReviewHref(slug,"preview",reviewBranch),"/"+key);
  assert.equal(isCanonicalReviewPage(key,"production",reviewBranch),false);
  assert.equal(legacyReviewHref(slug,"production",reviewBranch),null);
  assert.equal(legacyReviewHref(slug,"preview","studio-launch-polish"),null);
  assert.equal(isCanonicalReviewPage(key,"preview",undefined),false);
 }
 assert.equal(legacyReviewHref("corporate/delta","preview",reviewBranch),"/corporate-events#delta");
 assert.equal(legacyReviewHref("","preview",reviewBranch),"/#experiences");
 assert.equal(isCanonicalReviewPage("live-music","preview",reviewBranch),false);
 assert.equal(isCanonicalReviewPage("__proto__","preview",reviewBranch),false);
 assert.equal(legacyReviewHref("booking","preview",reviewBranch),null);
});
