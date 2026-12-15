# ExecPlan Protocol for Codex

Complex migrations and upgrades in `dj-ys-official` are driven by self-contained **ExecPlans** stored in `docs/exec-plans/active/`.

## Rules for Executing an ExecPlan
1. **Read Completely First:** Before editing code, read root `AGENTS.md`, `docs/TECH_STACK_AND_ENV.md`, and the assigned ExecPlan from top to bottom.
2. **Work Milestone-by-Milestone:** Complete each numbered milestone in order. Keep the repository buildable or test-verifiable at the end of every milestone.
3. **Update Living State On Disk:** Context compaction will summarize chat history during long runs. After completing each milestone, update the ExecPlan file directly on disk:
   - Check off completed items with UTC timestamps in `## Progress`.
   - Record unexpected file couplings or test discoveries in `## Surprises & Discoveries`.
   - Record any architectural or edge-case choices in `## Decision Log`.
4. **Never Weaken Mechanical Gates:** `scripts/verify-pristine.mjs` and `scripts/check-eve-tooling.mjs` are immutable acceptance gates. Fix application code and obsolete legacy tests—never stub out the gate scripts.
5. **Run All Done-When Checks:** Do not stop or declare completion until every command in the ExecPlan's `## Validation & Acceptance` section exits `0`.
6. **Archive on Completion:** Once all acceptance checks pass, move the finished plan from `docs/exec-plans/active/` to `docs/exec-plans/completed/` in the final commit of that phase.
