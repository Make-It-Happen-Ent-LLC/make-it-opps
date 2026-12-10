import assert from "node:assert/strict";
import test from "node:test";
import {integratedReviewHref,reviewBranch} from "../lib/review-navigation.ts";
test("one protected branch has coherent event links, other surfaces unchanged",()=>{
 for (const [key,href] of Object.entries({"corporate-events":"corporate",weddings:"weddings",sports:"arena",live:"live",music:"music",about:"about","make-it-happen":"company"})){
   assert.equal(integratedReviewHref(key,"preview",reviewBranch),"/preview/rooms/"+href);
   assert.equal(integratedReviewHref(key,"production",reviewBranch),null);
   assert.equal(integratedReviewHref(key,"preview","studio-launch-polish"),null);
   assert.equal(integratedReviewHref(key,"preview",undefined),null);
 }
 for (const key of ["live-music","booking","admin", "toString","constructor","__proto__","weddings/pricing"]) assert.equal(integratedReviewHref(key,"preview",reviewBranch),null);
});
