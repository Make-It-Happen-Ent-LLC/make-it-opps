# DJ YS visual-system extension

## Overview

Canonical project: `appgprj_6a98a19621c48191bae33aeabd55667c`. The incumbent baseline is v9, commit `b065e523b7a0b48adbed3d654586d80efaa4079c`. This revision extends its black, ivory and gold identity, real on-ice homepage image, supplied YS mark and standalone warm wedding direction. It does not establish a replacement brand.

The user’s current hierarchy is DJ YS first, with sports, corporate, artists/nightlife, private events and weddings as connected experiences. Five generated environments support that range. Actual photographs and documented credentials remain the evidence layer. This distinction applies even when an artist composite uses a real photograph as its source.

`DESIGN.md` remains preserved as historical project context. Its wedding-first entry rules and purple/lime marketing palette predate the accepted v9 direction and conflict with the user’s current explicit instructions. This document records the extension and that pre-existing drift; it neither silently rewrites `DESIGN.md` nor changes `.impeccable` design files. The operative implementation evidence is `app/restored.css`, `app/polish.css` and the components listed below.

## Colors

The incumbent public palette uses black (`--rh-black: #080808`), ivory (`--rh-ivory: #f2ede4`) and gold (`--rh-gold: #d9ae5d`) in `app/restored.css`. The polish layer adds readable muted text (`--rh-muted: #b9b0a3`). Gold carries emphasis, selection and primary actions. Weddings retain warmer paper and brown surfaces. Generated environment colors provide local atmosphere without replacing the shared typography, navigation or action colors.

## Typography

The existing display and body font variables remain in use. Large condensed uppercase headlines identify the performer and each experience; readable body text provides detail. The polish layer adjusts homepage section headings to weight 700, tracking −.025em and line height .98. The real logo is an image asset, never a generated approximation or a typed substitute.

## Layout

The main on-ice entry remains intact. The former room selection block becomes a full environmental surface with five text choices, a supplied YS mark, contextual copy and a real route link. Pointer, keyboard focus and click selection change the illustrated room. Mobile styles rearrange this composition rather than depending only on a desktop crop.

The photo journal combines a single finished performer/crowd artist composite with live HTML typography and separately captioned, unaltered archive photographs. Eight previously underused public photographs are added to the media archive. Eighteen existing wedding creative originals are retained; ten appear initially and eight remain available through disclosure.

The booking experience retains its three-step conversation and common inquiry endpoint. Its environmental backdrop follows event type while labels, controls, progress and errors remain normal accessible HTML. The dense operational backend is outside this visual extension.

## Elevation & Depth

Depth comes from environmental photography, controlled dark overlays, the real logo, overlapping composition and authentic media. Generated art remains illustrative. The journal’s public caption identifies its artist composite; the world selector and booking surroundings disclose illustrative environments. None of these images verifies a team relationship, client, artist appearance or actual wedding.

Source originals are retained under `media-source/worlds` and `media-source/performance/creative`. Optimized world derivatives live under `public/media/worlds`. The media manifest at `docs/media-manifest.json` records source type, documentary status and intended usage. The five environment families are an empty hockey arena, architectural corporate stage, candlelit industrial wedding reception, warehouse club and blue-hour private rooftop.

## Shapes

Public imagery uses large compositions and negative space. Primary actions retain the incumbent compact gold treatment. Form choices use restrained rounded corners and clear selected, focus and error states. Decorative frames do not replace the real media or obscure the information needed to choose and book an event.

## Components

- `WorldSelector.tsx` and `lib/visual-worlds.ts`: five shared categories, environmental selection, real-logo overlay and destination links. This is a category selector, not a claim of WebGL scene morphing.
- `PhotoJournal.tsx`: labeled artist composite plus unaltered photographic evidence, with a link into the expanded archive.
- `ScrollVideo.tsx`: viewport-triggered silent playback, pause outside the viewport, explicit pause/play and poster fallback. Reduced-motion and data-saving visitors receive optional playback. This is not scroll scrubbing. Sources load when the film enters view.
- `AvailabilityForm.tsx`: existing persistence path with event-specific surroundings, clearer validation, keyboard progression, duplicate-submit protection and retained input after a retryable error. Submission requests review; it does not reserve a date.
- `SiteHeader.tsx`: current-route indication, mobile navigation and Escape-to-close with focus returned to the toggle.

## Do's and Don'ts

- Preserve DJ YS as the main identity and the wedding experience as a distinct connected world.
- Keep the supplied logo and authentic archive material visible where they establish identity and evidence.
- Label generated environments and composites honestly; preserve unaltered documentary sources separately.
- Keep meaningful text, links, form state and controls in HTML.
- Preserve reduced-motion behavior and user control over silent films.
- Do not publish unverified career claims or imply generated environments depict actual DJ YS events.
- Do not describe automated mood boards, proposal generation, new portal theming or external payment/calendar/email integrations as delivered by this extension.

## Verification boundary

This document records source-observed implementation, not an independent test certificate. The parent implementation workflow records typecheck, lint, contract/preflight results, browser inspection, a marked inquiry test, video playback behavior and final production build/deployment outcomes in its release receipt. Completion and deployment claims must follow those actual results. No new backend objects or provider integrations are introduced by this revision.
