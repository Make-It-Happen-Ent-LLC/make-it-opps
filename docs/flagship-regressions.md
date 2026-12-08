# DJ YS Flagship regression ledger

| ID | Observed defect and evidence | Permanent guard |
|---|---|---|
| F-001 | At 1363×936 on hosted a997817, the headline and scene controls looked like two large floating dashboard rectangles that cut across Jordan's Arena photo. Production's film treatment kept the eye on the image. | Give the photograph one uninterrupted frame. Place copy and controls on deliberate editorial rails, never on opaque floating boxes over the image. Inspect matched Arena frames in the browser. |
| F-002 | At the same hosted view, the booking arrow was a blue square emoji even with U+FE0E. | Render a monochrome icon from currentColor in CTA control chrome; keep accessible CTA wording unchanged. Inspect in Chromium (emoji rendering varies by platform). |
| F-003 | First visual integration had a 76px header and mobile identity crossed the CTA. The audit later caught authority copy overlapping scene controls at 320px. | Check 72px sticky header, no horizontal overflow, no headline/controls intersection and ≥44px touch targets at 320, 375 and 390. Keep reserved copy space. |
| F-004 | Earlier motion iterations removed the shutter and gave a blank frame while the next photo decoded. | Keep the current three Arena cuts, test reduced motion and failed/slow image transitions, and leave current frame visible until the new frame is usable. |
| F-005 | Initial Flagship preview was a partial implementation and was sent before confirming the brief. | Link the exact commit; report pending requirements explicitly. Do not call a passing build, fixture, or preview a finished product. |
| F-006 | Prior audio assumptions conflated an official YouTube embed with first-party DJ masters. | Only show cleared and actually playable tracks. Test synthetic assets locally, and label fixture playback separately. No fabricated genres, recordings, or performance numbers. |
