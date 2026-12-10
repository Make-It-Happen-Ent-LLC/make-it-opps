# Corporate Delta field study (protected preview)

Route: /preview/rooms/corporate/delta. No homepage or Red Bull opener files change. This is an independently moving layered hero, not a rendered video or a flattened effect.

- Plate: user-supplied plane image, 2048×1152. Approved motion 0→+28px, 1→1.06×, 1.4s scrub.
- Jordan: native transparent RGBA from the supplied Google Doc, only empty margins trimmed. Native bbox [295,38,393,280]; lossless 98×242 WebP. Authored 56/12/22/85 box; small viewport correction preserves cap and shoes. Travel is scaled proportionally on artboards shorter than 640px; direction/opacity and the two independent scrub timings do not change. Approved motion +24→−56px, .98→1.04×, 1.1s scrub; opacity remains 1.
- Gradient: user-supplied registered gradient texture in a 12px desktop / 10px mobile bounded matte below the raster. Full artboard layer is logically underneath the opaque plate; only the deliberately exposed matte can display the shader. Low-alpha simplex gradient and pointer velocity ripple. No WebGL, reduced motion, or context loss keeps it static.
- Reduced/no-JS fallback: original matched 512×288 composite from the supplied Doc. GSAP activates only when both actual raster layers decode.
- Typography and links are live DOM, using existing shadcn Badge/Button. Desktop preserves specified composition; narrow layouts move controls into a safe lower stack. Booking opens the existing Corporate-preselected route.

The optional secondary close-up remains in the original source pack, unloaded by this standalone hero. No generated assets, face edits, new dependencies, or production changes.
