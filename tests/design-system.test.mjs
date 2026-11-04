import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
test("DJ YS shadcn components resolve through the local utils module", () => {
  const config = JSON.parse(read("../components.json"));
  assert.equal(config.aliases.ui, "@/components/ui");
  assert.equal(config.tailwind.cssVariables, true);
  const button = read("../components/ui/button.tsx");
  assert.match(button, /from ["']@\/lib\/utils["']/);
  const utils = read("../lib/utils.ts");
  assert.match(utils, /clsx/);
  assert.match(utils, /twMerge/);
});
test("Shared brand tokens are mapped into Tailwind and preserve local fonts", () => {
  const css = read("../app/design-tokens.css");
  for (const variable of ["--color-background", "--color-primary", "--color-muted", "--radius-lg", "--font-sans"]) {
    assert.ok(css.includes(variable), variable);
  }
  assert.match(css, /--font-djys-sans/);
  assert.match(css, /--font-djys-display/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(read("../app/layout.tsx"), /design-tokens.css/);
});
test("Live inquiries uses shadcn controls and the adapted 21st records table", () => {
  const source = read("../app/components/admin/LiveInquiries.tsx");
  assert.match(source, /InquiryRecordsTable/);
  assert.match(source, /components\/ui\/card/);
  assert.match(source, /components\/ui\/badge/);
  assert.match(source, /aria-live/);
  assert.match(read("../app/components/admin/InquiryRecordsTable.tsx"), /overflow-x-auto/);
  assert.match(source, /refreshQuery/);
});

test("Core workspace text and primary action colors meet WCAG AA contrast", () => {
  const css = read("../app/design-tokens.css");
  const hex = (key) => {
    const match = css.match(new RegExp(`(?:^|\\n)\\s*${key}:\\s*(#[0-9a-f]{6})`, "i"));
    assert.ok(match, `missing hex token ${key}`);
    return match[1];
  };
  const luminance = (color) => {
    const channels = [1,3,5].map((offset) => parseInt(color.slice(offset, offset+2),16)/255)
      .map((v) => v <= 0.04045 ? v/12.92 : ((v+0.055)/1.055)**2.4);
    return channels[0]*0.2126 + channels[1]*0.7152 + channels[2]*0.0722;
  };
  const contrast = (a,b) => {
    const levels=[luminance(hex(a)),luminance(hex(b))].sort((a,b)=>b-a);
    return (levels[0]+0.05)/(levels[1]+0.05);
  };
  assert.ok(contrast("--foreground","--background") >= 4.5, "page body text");
  assert.ok(contrast("--muted-foreground","--card") >= 4.5, "muted text on cards");
  assert.ok(contrast("--primary-foreground","--primary") >= 4.5, "primary action text");
});

test("Mobile buyer hero gives the booking CTA a full row and has readable navigation", () => {
  const css = read("../app/design-tokens.css");
  assert.match(css, /\.mh-hero-actions\s*>\s*\.mh-action\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/s);
  assert.match(css, /\.mh-hero-actions\s*>\s*\.mh-action\s*\{[^}]*white-space:\s*nowrap/s);
  assert.match(css, /\.mh-hero-actions\s*>\s*\.mh-caption-toggle\s*\{[^}]*grid-row:\s*2/s);
  const header = read("../app/components/SiteHeader.tsx");
  assert.match(header, /nm-cta-label-mobile/);
  assert.match(header, /nm-cta-label-desktop/);
});
