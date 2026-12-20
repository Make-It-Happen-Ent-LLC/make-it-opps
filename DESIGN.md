# DJ YS design system

## Public pages

Lead with one recognizable performance moment. Pair cream and ink with restrained gold accents. Keep the venue, audience and DJ legible across crops. Use approved media and record rights in the provenance ledgers. Provide a still image when motion is reduced, autoplay fails or WebGL is unavailable. Keep links, headings and the booking action usable before enhancement.

Use local Barlow Condensed for display, Manrope for body and controls, and the MIH Instrument Serif, Instrument Sans and DM Mono faces for editorial contrast. Check `app/fonts.css` and the local font assets before introducing another weight. Keep the shared header keyboard accessible and identify the active destination with `aria-current`.

## Components and interaction

`app/design-tokens.css` exposes semantic color, type, spacing, radius and focus values through Tailwind v4 `@theme inline`. Use the source-owned shadcn primitives in `components/ui/*`, configured by `components.json`. Merge utility classes with `lib/utils.ts`. Use `@ui-sdk/react` for controls such as the room toggle and Eve dialog. `@json-render/react` renders validated, authored catalogs for booking interfaces. Never accept arbitrary action names or destinations from model output.

Staff screens prioritize readable labels, tabular numerals and explicit loading, empty and failure states. Preserve visible keyboard focus, Escape dismissal, focus restoration and comfortable 44px touch targets. Test narrow screens, zoom, contrast and reduced motion.

## Records table attribution

`app/components/admin/InquiryRecordsTable.tsx` adapts [Records Table by theshanelevine on 21st.dev](https://mcp.21st.dev/@theshanelevine/components/records-table). DJ YS adds inquiry-specific sorting, a sticky lead ID, keyboard-accessible horizontal scrolling, mixed-state selection and copying visible selected IDs. Search and sorting operate locally within the authorized result set. Keep the credit and run `tests/inquiry-records-table.test.mjs` when editing the table.
