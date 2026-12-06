# Original-media correction — 6 December 2026

The later [cinematic presentation revision](STUDIO_CINEMA_REVIEW.md) supersedes
the homepage photo-carousel composition described here. Original photo selections
remain available for supporting placements.

The owner rejected the earlier blurry/pixelated selections. The active prominent
media has been changed, rather than merely increasing export dimensions or
sharpening the old material.

## What changed

- Homepage: original 3024×4032 performance photograph, 4284×5712 wedding photograph,
  and 2727×4240 artist photograph replace the soft arena film, heavily cropped
  first-dance frame and older club image. Automatic scene progression and pause
  remain. Desktop performance framing leaves the face to the right of the type;
  mobile has an independent crop and lower headline placement.
- Corporate: an original 3024×4032 CES photograph replaces the 1280×720 timelapse
  still in the hero and the homepage experience link.
- Sports and music: the original performance photograph replaces the enlarged
  arena/720p action footage in the prominent hero placement.
- Live: the original artist photograph replaces the older stage image. Artist
  performance uses a separate 4032×3024 stage original.
- Wedding: the original couple/DJ photograph replaces the hero video frame. The
  first-dance film was regenerated from the 2160×3840 source, at 1600 pixels wide
  on desktop and 1080 on mobile. Its desktop composition is a narrower portrait
  presentation, avoiding the former full-width enlargement.
- Shared StudioPhoto uses explicit local responsive variants. No image is
  upscaled, reconstructed, face-edited or given generated detail. EXIF orientation
  is applied before proportional downsampling. Default WebP output strips source
  metadata. Existing source material and publication-review boundaries are retained.

## Selection evidence

Retrieved originals from the connected Make It Happen Google Drive account,
including the existing Website Selects and original media folders. A 3840×2160
club recording was inspected and rejected because the original itself is out of
focus. A 4K label was not treated as evidence of sharpness.

[Source IDs, original dimensions, hashes and deliveries](studio-original-media.json)
record the selected material. The earlier exports and source archives were kept;
they were not destructively replaced.

## Browser review

Actual Chromium captures are in [the review folder](design-review/2026-12-06).
Representative evidence:

- [Desktop opening](design-review/2026-12-06/home-1440.png)
- [Mobile opening at 2× pixel density](design-review/2026-12-06/home-390.png)
- [Corporate opening](design-review/2026-12-06/corporate-1440.png)
- [Wedding opening](design-review/2026-12-06/weddings-1440.png)
- [Wedding film](design-review/2026-12-06/wedding-film-1440.png)

Compared these captures with the retrieved originals using view_image. Checked
source focus, browser-selected file dimensions, crop, headline/face overlap,
responsive composition and loaded media. The tested mobile hero photographs have
at least 2.5 source pixels per displayed CSS pixel for the cover crop; this
supports the tested devicePixelRatio of 2. Desktop photos exceed 1× at the tested
1440×1000 viewport. No horizontal overflow was detected in the inspected routes.
[Browser measurements](design-review/2026-12-06/media-browser.log) include actual
file dimensions rather than density-corrected HTML naturalWidth values.

Automatic scene advancement, pause and static reduced-motion behavior were
retested. Build, typecheck, lint and the 61-check preflight pass. Full verification
remains 112 passes and the same 17 pre-existing failures. One source-filename
assertion was updated to the replacement photograph; no failing checks were
removed. Authenticated journeys and live persistence were not reclassified as
verified: the same missing service credentials apply.

As in the prior review, browser inspection used an isolated public-rendering copy
without Clerk middleware, leaving repository authentication intact. The Browser
extension was unavailable and Cloud browser startup had failed, so actual
Playwright Chromium screenshots were used. No deployment or external sharing
changes were made. This is a source-quality correction to the review candidate.
