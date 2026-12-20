# Launch Checklist

## Platform

- [ ] ChatGPT Sites imported the complete source package.
- [ ] D1 binding is named `DB`.
- [ ] R2 binding is named `FILES`.
- [ ] Both migrations applied successfully.
- [ ] `ADMIN_EMAILS` contains the owner’s real ChatGPT account email.
- [ ] `PUBLIC_SITE_URL` uses the final host.
- [ ] `DEMO_MODE=false` for real operations.
- [ ] `/api/admin/health` has no error state.

## Public experience

- [ ] Homepage works with WebGL enabled.
- [ ] Homepage remains complete with WebGL disabled.
- [ ] Reduced-motion mode is complete.
- [ ] Mobile navigation and inquiry form work.
- [ ] Every public route has approved copy and metadata.
- [ ] Dynamic sitemap and robots output use the final host.
- [ ] No placeholder domain, demo email, fake scarcity, or unapproved price is public.

## Findability, analytics and performance

- [ ] Vercel project `dj-ys-official` → **Analytics** tab: Web Analytics is enabled. This is a dashboard toggle, not an environment variable — nothing to add to `.env` or Vercel env vars. (Enabled on `dj-ys-official` during this pass.)
- [ ] Confirm `@vercel/analytics` needs no configuration: `app/layout.tsx` renders it only when Vercel's built-in `VERCEL` variable is set, so it is skipped in local builds (see `docs/INTEGRATIONS.md`).
- [ ] `PUBLIC_SITE_URL` is set to the final public host in Vercel Production (interim: `https://dj-ys-sites-migration.vercel.app`; change to `https://djysofficial.com` when the domain is approved, then redeploy Production).
- [ ] `https://<host>/robots.txt` and `/sitemap.xml` use the final host; the sitemap lists the 17 public routes plus any published blog posts; preview deployments send `X-Robots-Tag: noindex, nofollow` and return an empty sitemap.
- [ ] Structured data on `/` and the service routes validates, and publishes no unconfirmed phone, email, street address, price range or rating.
- [ ] `POST /api/analytics` returns `201` on the live host and `page_view` / `booking_started` / `booking_completed` rows appear in Neon `audit_events` (`entity_type = 'conversion'`).
- [ ] `/privacy` discloses both analytics layers (cookieless first-party log + Vercel Web Analytics).
- [ ] Owner decisions closed: public contact details for LocalBusiness data, Google Business Profile verification, custom-domain approval, Google Search Console access — see `docs/DJYS-OWNER-HANDOFF.md`.
- [ ] Lighthouse run per `docs/SEO-ANALYTICS-PERFORMANCE.md` (budget: 90+ in Performance, Accessibility, Best Practices and SEO on mobile; Best Practices and SEO also on desktop). **Current status: Accessibility 100, SEO 100, Best Practices 100 on Vercel (96 locally without a database), mobile Performance 59–83 — the mobile Performance budget is NOT met yet**; the gate is QA sign-off on the performance refactor, not this checklist item alone.

## Claims and media

- [ ] Minnesota Wild wording and mark permission reviewed.
- [ ] PWHL Frost wording and mark permission reviewed.
- [ ] Tour and artist relationship labels approved exactly.
- [ ] Barack Obama inauguration item remains hidden until corroborated and approved.
- [ ] 20+ years wording approved.
- [ ] Logos, photography, video, mixes, testimonials, and client marks have documented rights.

## Sales and operations

- [ ] Inquiry creates one D1 lead and one next-action task.
- [ ] Duplicate submission is idempotent.
- [ ] Calendar create/update and ICS feed work.
- [ ] CRM stages, notes, assignment, reports, and exports work.
- [ ] Proposal public link and accept/decline workflow work.
- [ ] Contract provider webhook works in test mode.
- [ ] External payment link/processor and reconciliation webhook work in test mode.
- [ ] Client portal roles and revocation work.
- [ ] R2 upload and authorized download work.
- [ ] Guest-list capacity, duplicate control, and check-in work.
- [ ] Automation stop conditions and retry behavior are tested.

## Security and privacy

- [ ] No secret appears in source, screenshots, or chat history.
- [ ] Unauthorized `/admin` and `/portal` requests fail.
- [ ] Owner-only staff changes fail for non-owner roles.
- [ ] Private documents fail for unauthorized users.
- [ ] Webhook signatures reject invalid requests.
- [ ] Public rate limits return `429` under abuse.
- [ ] Privacy, retention, deletion, and incident owners are approved.
- [ ] No payment-card data is collected by the Site.

## Release

- [ ] `npm run verify` passes.
- [ ] Production build passes in the Sites runtime.
- [ ] Private preview reviewed on desktop and mobile.
- [ ] A reviewed version is saved before deployment.
- [ ] Share audience is verified before public publishing.
- [ ] Post-launch smoke test and monitoring review completed.
