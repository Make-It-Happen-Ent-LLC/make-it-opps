# Operations runbook

1. Select the correct Vercel environment and isolated Neon branch. Configure the required values from `.env.example` as Vercel Environment Variables; keep secrets out of source, logs and tickets. Production and preview need distinct data and scoped credentials.
2. Review the SQL in `drizzle/neon/` and the target branch before applying migrations using the approved database migration procedure. Back up and verify recoverability first. `npm run db:generate` only generates migration files.
3. Configure Neon Auth and bind the owner with `DJYS_BOOTSTRAP_OWNER_SUBJECT`. Add staff with the appropriate subject-bound role. Test a client invite and planner finance redaction with separate identities.
4. Configure private storage according to [R2 storage](R2-STORAGE.md). Authorized owners upload rights-review files through `/api/admin/assets`; check inventory and authorized/unauthorized reads. Do not publish the bucket or move unapproved assets into `public/`.
5. Provision a distinct random `RATE_LIMIT_SALT` of at least 32 characters in each environment before routing traffic. Missing or short secrets fail closed; never disable production rate limiting to make a form pass. Check `/api/admin/health`, but treat configured status as a diagnostic, not proof of end-to-end provider delivery. Test inquiry persistence, rate limits, object access and actual external adapters in the intended environment.
6. Review [Realtime](REALTIME.md) and [Eve agents](EVE_AGENTS.md) before enabling optional services. Provider credentials, reachable endpoints, session isolation, budgets and browser testing are separate release requirements.

Use `npm run verify` and the other checks in [verification](VERIFICATION.md). Do not execute deployment or promotion scripts merely to run local checks.

Production builds run a configuration-presence check before compilation. Never bypass it by inserting placeholder secrets. Check live delivery, provider webhook signatures, and actual owner/client access separately. The operational runner accepts a dedicated CRON_SECRET (minimum 32 characters) at /api/admin/automations/run; configure an approved schedule only after preview validation. Manual internal checks are available in the Admin Automations view. External reminders are not sent by this runner.
