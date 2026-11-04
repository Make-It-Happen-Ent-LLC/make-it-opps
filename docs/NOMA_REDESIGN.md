# DJ YS / Noma reference adaptation

Reference: https://noma-studio.modulify.website/ — visited September 27, 2026.

Inspected the complete homepage, photographic slideshow, service accordion, process panels, project carousel, studio and contact page structures. The recreated homepage uses full viewport photography, condensed display typography, paper/black sections, cobalt blue controls, a sticky photographic collage, expandable event rows, planning panels, existing performance film, wedding feature, FAQ, inquiry flow and editorial source links.

DJ YS content replaces the template's studio claims. No template prices, testimonials, metrics, awards, capacity claims or contact details are copied. Supplied public DJ YS media is reused; credential imagery remains gated by existing environment configuration. Existing event routes, media archive, private operating system, APIs, D1 and R2 bindings remain intact. No schema migrations were changed or rerun.

Implementation: app/components/NomaJourney.tsx, app/noma.css; scoped homepage header in SiteHeader.tsx. Legacy PerformanceJourney is retained for reversibility, but is no longer the homepage entry.

Validation: TypeScript, ESLint, 32 existing contract/authorization/guest-list/MCP tests and 59 source preflight checks passed. Browser review covers desktop, 390px phone viewport, image loading, mobile menu/Escape, event accordion and inquiry step validation without submission. The new page uses no WebGL; CSS and slideshow honor reduced-motion settings. No real inquiry was submitted during QA.

## Motion revision, September 27

Revisited the original in a browser and compared successive screenshots of the opening, slideshow, downward and upward collage scroll, services accordion, pinned planning panels, testimonials, pricing tabs, FAQ, and footer. The reference collage reverses its masked headlines and image zoom on upward scroll; the header reappears. Some split headings on the reference stayed hidden during observation, so their intended complete timing could not be verified.

Added GSAP scroll timelines: photo-first opening, wordmark entrance, hero recession, 260vh three-column collage with late staggered line reveals and reversible zoom, repeatable character reveals, expanding service and FAQ content, and 400vh desktop planning panels. Added section entrances, film frame expansion, wedding parallax, footer lettering, header direction response, and a locally hosted licensed script font. Mobile planning remains manually operable; reduced-motion uses static content and stops automatic slides. Existing DJ YS content and business flows are retained.
