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
