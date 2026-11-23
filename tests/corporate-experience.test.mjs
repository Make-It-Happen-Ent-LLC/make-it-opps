import test from "node:test";
import assert from "node:assert/strict";
import {
  corporateContentSchema, defaultCorporateContent, normalizeDecisionContext,
  deterministicSegment, buildCorporateSpec, safeCorporateContent,
} from "../lib/corporate-experience.ts";

test("corporate content is a constrained editable component catalog", () => {
  assert.equal(corporateContentSchema.parse(defaultCorporateContent).slides.length >= 3, true);
  assert.throws(() => corporateContentSchema.parse({...defaultCorporateContent,slides:[{...defaultCorporateContent.slides[0],src:"https://evil.example/tracker.jpg"}]}));
  assert.throws(() => corporateContentSchema.parse({...defaultCorporateContent,ctaHref:"javascript:alert(1)"}));
});

test("source context is normalized, stripped of PII, and size bounded", () => {
  const r=normalizeDecisionContext({utm_source:" LinkedIn ",utm_campaign:"corporate-q4",referrer:"https://example.com/customers?email=john@example.com",intent:"trade-show",customerEmail:"private@example.com"});
  assert.deepEqual(Object.keys(r).sort(),["intent","referrerHost","utmCampaign","utmSource"]);
  assert.equal(r.referrerHost,"example.com");
  assert.equal(JSON.stringify(r).includes("john@"),false);
});

test("explicit customer intent takes precedence over acquisition hints", () => {
  assert.equal(deterministicSegment({intent:"holiday-party",utmSource:"linkedin",utmCampaign:"ces-tradeshow"}),"holiday");
  assert.equal(deterministicSegment({utmSource:"expo",utmCampaign:"ces-2026"}),"expo");
  assert.equal(deterministicSegment({utmSource:"google",utmCampaign:"nonprofit-gala"}),"gala");
  assert.equal(deterministicSegment({}),"general");
});

test("decisions may select only approved variants, never generate arbitrary markup", () => {
  const s=buildCorporateSpec(defaultCorporateContent,"expo");
  assert.equal(s.root,"corporate");
  assert.equal(s.elements["corporate"].type,"CorporateLayout");
  assert.deepEqual(s.elements["corporate"].children,["heading","carousel","brief"]);
  assert.equal(s.elements["brief"].type,"CorporateBrief");
  assert.equal(s.elements["heading"].props.heading,defaultCorporateContent.headline);
  assert.equal(s.elements["brief"].props.question,defaultCorporateContent.variants.expo.question);
});

test("invalid published JSON fails closed to safe default",()=>{
  assert.deepEqual(safeCorporateContent({slides:[{src:"https://bad.example"}]}),defaultCorporateContent);
});