# Flagship upgrade visual review

Baseline: PR #26 candidate deployment at `https://dj-ys-sites-migration-67civt5yl.vercel.app/`, release SHA `7b117484dd71ae91157def9388628d654387a6de`.

The after images use the same source branch as this PR, rendered locally at 1440 × 1000 and 390 × 844. For local visual capture, Clerk middleware was temporarily bypassed in the build because its development handshake stalled in this cloud environment. The source middleware was restored immediately afterward and the final production build includes it. Auth and authorization were checked separately.

| Surface | Before | After |
| --- | --- | --- |
| Home, desktop | [Before](before-home-desktop.png) | [After](after-home-desktop.png) |
| Home, mobile | [Before](before-home-mobile.png) | [After](after-home-mobile.png) |
| Experience index, desktop | [Before](before-experiences-desktop.png) | [After](after-experiences-desktop.png) |
| Experience index, mobile | [Before](before-experiences-mobile.png) | [After](after-experiences-mobile.png) |
