# Launch checklist

- [ ] Confirm the release revision, rollback path and owner approval.
- [ ] Run pristine, audit, verification, Eve manifest and secret-free build checks; record results.
- [ ] Review and apply approved migrations to the correct Neon branch; confirm backup and rollback procedures.
- [ ] Verify Vercel Environment Variables and scoped provider credentials for the intended environment, including Clerk owner subject and salted rate limits.
- [ ] Test signed-in owner, staff, client and planner permissions; confirm financial redaction and private file access and denial.
- [ ] Exercise inquiry submission, duplicate retries, proposal/contract/payment workflows and audit records with authorized test data.
- [ ] Verify private object storage, notification delivery and each enabled external integration in the real environment.
- [ ] Test Realtime and Eve with separate principals and live services before enabling them; verify budgets and disable controls.
- [ ] Review media rights, responsive rendering, accessibility, metadata, sitemap and preview noindex behavior.

Passing local tests alone is not a production deployment or a live-integration acceptance.
