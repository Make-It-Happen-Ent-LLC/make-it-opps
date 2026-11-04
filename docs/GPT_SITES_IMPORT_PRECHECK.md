# GPT Sites Import Precheck

## Source package
- `.openai/hosting.json` declares D1 `DB` and R2 `FILES`.
- No `project_id` is included, so Sites can create or bind a new private review Site.
- `.openai/hosting.json` is authoritative for Sites resource provisioning. The all-zero D1 UUID in `wrangler.jsonc` is a source-package placeholder and must be replaced by the provisioned database before migrations run.
- Source uses Vinext / Next.js App Router, React 19, TypeScript strict, Tailwind 4, GSAP, R3F, Three.js, Drizzle, and Zod.
- `node_modules`, `.next`, `dist`, local logs, and secrets are excluded from the package.

## Required first import actions
1. Read `CHATGPT_SITE_PROMPT.md`.
2. Provision `DB` and `FILES`.
3. Apply `drizzle/0000_djys_operating_system.sql` and `drizzle/0001_operating_defaults.sql`.
4. Configure `ADMIN_EMAILS` and leave `DEMO_MODE=true` for the private presentation.
5. Run typecheck, lint, tests, preflight, and production build.
6. Review `/`, `/weddings`, `/corporate-events`, `/live`, `/admin`, and `/portal` on desktop and mobile.
7. Test reduced-motion and WebGL-disabled behavior.
8. Keep the first version private.

## Public launch blockers
- Owner/admin email
- Final domain
- Verified claim wording
- Logo and media usage approvals
- Real testimonials and case studies
- Final package economics
- Resend sender/domain
- Calendar sync decision
- Contract provider
- External hosted payment and webhook reconciliation plan
- Privacy/terms review

## Acceptance evidence
The import is ready only when D1/R2 are live, migrations pass, protected routes enforce authorization, inquiries persist, admin/calendar/portal workflows work, and no public claim bypasses the rights desk.
