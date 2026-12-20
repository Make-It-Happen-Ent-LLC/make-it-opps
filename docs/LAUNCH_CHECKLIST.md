# Release checklist

## Before review

- [ ] Record candidate SHA, parent, CI result, dependency audit and secret-free build.
- [ ] Check CinemaHome, seven destinations, Rooms, booking context and Field Notes across mobile and desktop. Review keyboard navigation and reduced motion.
- [ ] Verify media rights, approved claims, legal copy, canonical URLs and indexing. Keep unpublished examples private.
- [ ] Confirm Vercel Environment Variables scope, development Clerk instance, isolated Neon branch and private storage for Preview.

## Before an approved release

- [ ] Verify the migration journal, recovery point, previous compatible version and rollback owner.
- [ ] Prove subject-bound roles, planner redaction, revoked access, upload limits and authorized private streaming via `/api/admin/assets` and document downloads.
- [ ] Test inquiry replay, provider notifications and payment and contract webhook handling using authorized test accounts.
- [ ] Validate Realtime renewal and any enabled model workflows. Keep unverified integrations disabled.
- [ ] Record explicit release approval and the rollback decision criteria. A branch push or Preview result alone does not grant approval.

## After an authorized release

- [ ] Verify the deployed SHA, public HTML, indexing and private-route denial. Review sanitized health errors. Escalate unexpected permission changes immediately.
