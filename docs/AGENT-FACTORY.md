# DJ YS agent-neutral software factory

**One source, one contract.** This repo is the implementation authority; a harness is interchangeable. GitHub owns code/PRs and checks; Linear/Board own assigned work and its claim if used; Port owns scoped integration workflows and resource inventory. None of those services is required just to clone, build, and test.

## 1. Bootstrap a fresh worker
Only Git, Node (pinned in `.node-version`, minimum 24), npm (exact `packageManager`) and access to the private GitHub repository/npm registry are required. No specific agent, editor, shell, OS, cloud worker, API keys or production account is required.

```bash
git clone --branch v2-trunk https://github.com/Make-It-Happen-Ent-LLC/make-it-opps.git
cd make-it-opps
npm run factory:bootstrap
```

If using an existing checkout, fetch and confirm the canonical remote and latest `origin/v2-trunk`. Never reset someone's working files. Use a new worktree or task branch based on the latest integration SHA. Linux, macOS and Windows run identical npm commands; follow the preflight's exact version diagnostics rather than reinstalling globally on every task. A clean, unconfigured checkout is the verification environment; development credentials live separately in `.env.local` (ignored).

## 2. Work from a bounded task
Read `AGENTS.md`, `DESIGN.md`, the relevant route/module and tests, then the active execution plan if applicable. Identify task ID, scope, acceptance criteria, base SHA, file ownership, and dependencies. If Board is involved, claim that task before editing; don't create duplicate workers or PRs. No task: report availability; ambiguous requirement: ask only the missing decision. Update code and tests together, never weaken existing acceptance checks.

## 3. Verify once, with caching
```bash
npm run factory:verify
```

Native Turbo tasks are the identical lint, typecheck, unit/PGlite tests, pristine gate, legacy contracts, build-policy test and Next build. Local task cache reuses results only when inputs match. The command additionally compiles both Eve tool manifests and runs the production dependency audit (registry required, no provider credentials). GitHub CI invokes this same contract; Vercel CI executes the tagged native tasks with caching. Only these required status contexts gate the PR. Documentation-only changes can skip a deployment build; first builds and uncertainty build normally. A monolithic Next app still needs a build for runtime changes; cache is not a guarantee of free builds.

For visual changes, capture desktop and mobile routes matching the task. For integration changes, verify the exact Preview target with isolated credentials and authorized live checks, never use Production credentials or submit fake live records. Keep provider/worker flags off unless expressly authorized.

## 4. Review and release
Commit only scoped files. Open or update one PR against `v2-trunk` (not legacy main). Include task ID, base/head SHA, concise changes, commands and pass/fail, visual or integration evidence, known risks, and rollback reference. Resolve review findings. Required GitHub CI and Vercel CI must be green on the exact head and base current; never bypass branch protection. Squash only when merge/release is authorized. Production follows `v2-trunk`; recheck the deployed SHA and READY status and the affected user journey. Do not trigger duplicate builds or promote a failed candidate; previous live deployment remains rollback target.

## 5. Operational safety and handoff
No Vercel sandbox, hosted worker, paid model call, production migration, DNS change, key creation/rotation or deployment without the corresponding authorization and budget. Ordinary local verification needs none of that. Neon Auth subjects, database/environment isolation, R2 private access, transactional audit and approved Eve tools are hard invariants from AGENTS.md. Use Port workflows for scoped provider provisioning or rotation, not hand-copying credentials into agents. Never print or commit keys, tokens, connection strings or customer data.

A finished task includes a reviewable PR, exact SHA, check evidence, deployment URL if authorized, and any blocker with the smallest next action. Update the original claim/task rather than inventing new work. The next agent can resume from Git, the task record and this contract.
