# Preview deployment budget — Neon Free branch limit

Operational runbook for Vercel **preview** deployments of `dj-ys-official`
(`prj_4ATolAkRjpJGUmOdM1dSnFoqMb0g`, team `team_eHaNP4dzaTUp1hiryconCJJm`).

## Why there is a budget

The Neon marketplace resource `dj-ys-preview-neon` (`store_tyv2ukhJd2n9szEd`,
Neon project `square-grass-68527369`, installation `icfg_pUaryG2efNBShDYBMCw9RTGM`)
is attached to the **Preview** environment only. Its Neon installation is on the
**Free** plan: **10 branches per project, including the project root**.

- The Vercel–Neon action **"Create database branch for deployment"** runs on
  **every** preview deployment — a git-integration preview per push **and** an
  ad-hoc `vercel deploy` preview from the CLI — and creates one Neon branch.
- The branch is only released when that **deployment is deleted**.
- With ~9 live preview deployments the next preview build fails in ~0 s with
  `BUILD_FAILED / "Resource provisioning failed"`, and
  `GET /v1/deployments/<dpl>/integrations` reports the Neon action
  `"Branch limit reached. Upgrade your plan or delete unused branches."`
- Production builds are unaffected (the preview resource is not injected into
  production), and the project's Vercel `deploymentExpiration` setting is far too
  slow (30 days) to help.

So: **every live preview deployment holds one Neon branch.** Preview deployments
are a shared, finite resource — 9 concurrent previews exhaust the Free plan.

## Team rules (interim, until the owner decides on t_e8390d40)

1. **No more than 5 preview deployments stay alive at any time.** That leaves the
   4 launch-stack PR heads plus one working slot and keeps ~4 Neon branches of
   headroom under the 10-branch cap.
2. **Ad-hoc previews are deleted as soon as the check is done.** A worker who runs
   `vercel deploy` (or any CLI preview, `source: "cli"`) must delete that preview
   deployment after the check — `vercel remove <dpl> --yes` or the API
   `DELETE /v13/deployments/<dpl>?teamId=…` — instead of leaving it alive. The
   `--max-age-hours` prune mode exists for the ones that get forgotten.
3. **Do not add new entries to `vercel.json` → `git.deploymentEnabled`.** Each
   allowed branch prefix is one more source of preview deployments (and Neon
   branches). Keep the existing allowlist; PR #71 (`feat/**`) is the only pending
   change and is decided there, not by adding more patterns.
4. **Do not push a branch under an allowed prefix just to ship docs or a script.**
   `docs/**` is not in the allowlist, so a `docs/…` branch creates no preview
   deployment at all. Use it for non-runtime changes.

## When previews start failing

Symptom: a preview deployment ends `BUILD_FAILED` in ~0 s with
`"Resource provisioning failed"`, or the Neon action for the deployment reports
`"Branch limit reached"`. (See the `vercel-neon-preview-branches` skill for the
verified API calls and the exact failure traces.)

### 1. Prune stale preview deployments

From the repo root:

```bash
# Always dry-run first: prints the keep/delete table, deletes nothing.
node scripts/prune-vercel-previews.mjs

# Then delete the previews it marked DELETE (never production, never BUILDING/QUEUED,
# never the newest preview per open-PR head SHA).
node scripts/prune-vercel-previews.mjs --apply
```

Expected steady state: the dry-run shows `previews: 4  keep: 4  delete: 0` —
one READY preview per launch-stack PR head. Anything else shown as `DELETE` is a
stale duplicate or an ad-hoc preview and should be removed with `--apply`.

Keep SHAs are resolved automatically from the repo's open pull requests
(`gh pr list`, falling back to `gh api`). To keep a specific head without gh, or
to protect an extra commit:

```bash
node scripts/prune-vercel-previews.mjs --keep 5c03fa20 --keep ba9fdd44 --keep 73d283be --keep 97d8ecb0
```

To clean up only forgotten ad-hoc CLI previews (git-integration previews are
left alone, and the newest per keep SHA is always kept):

```bash
node scripts/prune-vercel-previews.mjs --max-age-hours 4          # dry run
node scripts/prune-vercel-previews.mjs --max-age-hours 4 --apply  # delete
```

If `gh` is unavailable, pass the keep SHAs with `--keep` (repeatable) or pass
`--no-gh --keep …`; the script refuses to run with no keep SHAs unless
`--no-keep` is given, so it never silently plans "delete everything".

### 2. What the script does (and never does)

`scripts/prune-vercel-previews.mjs` (Node stdlib only; zero new dependencies):

- Lists deployments with `GET /v6/deployments?projectId=…&teamId=…&limit=100`
  through the authenticated `vercel` CLI (`vercel api`, no raw token needed) or
  `VERCEL_TOKEN` REST if set.
- Considers only preview deployments (`target !== "production"`).
- **Never deletes** a production deployment, a `BUILDING` / `QUEUED` /
  `INITIALIZING` deployment, or the newest preview deployment for a keep SHA.
- Exits `0` on success, `1` if any delete (or the post-apply re-list) fails, `2`
  on usage/config errors. `--json` prints the plan as JSON for automation.

Run its unit tests with:

```bash
node --test tests/prune-vercel-previews.test.mjs
```

### 3. Verify

```bash
# Re-run the dry run: it must now show delete: 0.
node scripts/prune-vercel-previews.mjs

# Neon action state for a preview deployment (must be "succeeded" after pruning):
vercel api "/v1/deployments/<dpl_uid>/integrations?teamId=team_eHaNP4dzaTUp1hiryconCJJm"
```

Then re-trigger the preview that failed (push, or create one for a PR head
without pushing: `POST /v13/deployments?teamId=…` with
`{"name":"dj-ys-official","gitSource":{"type":"github","repoId":1445143963,"ref":"<40-char sha>"}}`,
poll `GET /v13/deployments/<id>?teamId=…` until `READY`, and confirm the Neon
action is `succeeded`).

### 4. If a preview still cannot be created

With ≤5 live previews a fresh preview should provision its Neon branch. If the
Neon action still reports "Branch limit reached", stale Neon branches may outlive
their deployments. Do not delete Neon branches from here — the Vercel–Neon
installation owns them, and the owner decision (plan upgrade to Launch, or
disconnect the preview resource) is tracked on **t_e8390d40**. Escalate to
`lead` with the dry-run table and the Neon action output.

## Manual one-offs

```bash
# Delete one preview deployment (CLI on this machine is authenticated as opps-5637):
vercel remove <dpl_uid> --yes
# or API:
vercel api "/v13/deployments/<dpl_uid>?teamId=team_eHaNP4dzaTUp1hiryconCJJm" -X DELETE --dangerously-skip-permissions
```

Never run the API DELETE against a deployment with `target: "production"`. The
script above encodes that rule — prefer it over hand-picked deletes.
