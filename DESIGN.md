# DJ YS design system

The public experience is cinematic and editorial: real event imagery, expressive typography, restrained gold, warm paper and dark surfaces. `CinemaHome` introduces the brand and each destination owns its composition. Maintain clear booking paths and avoid unsupported claims, public price promises, and unauthorized media.

`app/design-tokens.css` maps semantic color, typography, spacing, radius, focus and motion tokens through Tailwind v4 `@theme inline`. Local typography includes Barlow Condensed and Manrope alongside MIH Instrument Serif, Instrument Sans and DM Mono. `components/ui/*` contains source-owned shadcn primitives; `@ui-sdk/react` supplies interaction components and `@json-render/react` renders only the allowlisted booking catalog. See `components.json` and `lib/utils.ts`.

The Command Center and client portal prioritize readable controls, clear status, dense tables, keyboard access, and role-scoped content. Motion must respect reduced-motion preferences, media needs static fallbacks, and forms must retain understandable error states. Preserve media provenance ledgers and rights review before publication.

`app/components/admin/InquiryRecordsTable.tsx` is a substantial DJ YS adaptation of [Records Table by theshanelevine](https://mcp.21st.dev/@theshanelevine/components/records-table). It operates on the authorized 50-row Realtime projection and includes sorting, selection and keyboard-accessible scrolling. Authenticated browser and responsive visual QA remain separate from build and unit-test results.
