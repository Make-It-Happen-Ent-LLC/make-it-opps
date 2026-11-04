# PBI-14 — D1 / R2 → Neon migration execution pack

Date: 2026-11-04 (Central)  
Repository: `mplsjohnnycage/dj-ys-sites-migration`  
Worktree: `/home/sprite/workspaces/djys-bot14`  
Branch: `bot14/d1-neon-migration-pack`  
Base: `ef1770bac364f0f209bd78274e32c3f9d661e82a` (`migration/native-nextjs-foundation`)  
Mode: **READ-ONLY / DRY-RUN ONLY — no source export, target import, object transfer, or production writes**

## Executive status

- **Schema inventory:** 32 D1 base table names and 32 Neon base migration table names; exact name-set match in this checkout. This is structural source inspection, not row/data reconciliation.
- **Eve session ownership migration:** `0001_eve_session_owners.sql` was absent from Drizzle's journal. Added ordered journal entry `idx=1`, and expanded the PGlite clean-bootstrap test to apply 0000 + 0001 and assert 33 tables. Local test results: 4/4 pass (journal ordering, 33-table bootstrap, subject uniqueness, retry-key idempotency).
- **D1 row counts/checksums:** NOT RUN. No authorized consistent D1 snapshot/export or source credentials supplied. CSV is a per-table reconciliation template, not fabricated counts.
- **R2 inventory:** NOT RUN. `wrangler.jsonc` identifies legacy binding `FILES` → `dj-ys-files`; no authorized R2 ListObjects credentials/session available in this worktree. The `private-assets/archive` directory is absent here (0 files observed in this checkout). This is not evidence the source bucket is empty.
- **87-file claim:** `scripts/seed-private-assets.mjs` enforces `names.length === 87` as a runtime local-package precondition. It POSTs to `${DJYS_SITE_URL}/api/admin/assets` with optional `OAI-Sites-Authorization`; it is not a Neon S3/R2 importer and does not target `dj-ys-private`.
- **Import DRY-RUN:** no live DB connections were made. No writes, object puts/deletes, source deletion, or credentials were attempted.

## Required owner decision — historical D1 records

The Nov 3 migration handoff says existing database records do not need migration; the Nov 4 backend status calls for an approved/reconciled export/import. Scope is **UNKNOWN — Johnny must decide**. If in scope, supply an approved consistent D1 snapshot and retention/privacy scope. If out of scope, document the fresh-start policy, old-system retention/export obligations, and confirm no active workflow depends on historical rows.

## Per-table manifest

`d1-neon-reconciliation-template.csv` contains one row per D1 source table. Populate source/export/import/reject counts, deterministic canonical-row SHA-256 checksums, stable key, FK checks, and evidence references only after the approved snapshot and isolated target are available. Use a consistent snapshot timestamp and deterministic ordering/serialization; exclude volatile fields only under an owner-approved rule. Preserve IDs, integer cents, timestamps, nullable values, audit history, idempotency/rate-limit state per retention decision. No row count or checksum is asserted in this pack.

## R2 / object manifest

`r2-object-inventory.csv` is intentionally marked blocked. Required next operation is an authorized paginated `ListObjectsV2` over the full relevant bucket/prefix scope (at minimum `brand-archive/` and `documents/`, plus all other application-referenced prefixes). Record key, size, content type, modified time, ETag and independent SHA-256; map source key to destination key and `documents.object_key`; verify private ACL and signed-in preview retrieval. ETag is not assumed to be a cryptographic checksum. Do not make the bucket public. Reconcile the local 87-file package separately from source bucket contents.

## Clean bootstrap change

- Added `0001_eve_session_owners` to `drizzle/neon/meta/_journal.json` as `idx=1` after `0000_past_molten_man`.
- `tests/neon-migration.test.mjs` now asserts journal order and applies both SQL files in a fresh PGlite database, asserting 33 public base tables including `eve_session_owners`.
- This proves a local PGlite bootstrap from the checked-in SQL files. It does **not** prove the migration was applied to Preview Neon, prove remote Drizzle migrator behavior, or establish production state. Do not run `drizzle-kit migrate` against any shared/production database as part of this task.

## Import runbook — gated, not executed

1. Johnny resolves historical D1 data scope and approves the dataset/privacy scope.
2. Bot 7 provisions/identifies a dedicated isolated Neon Preview branch and confirms no production DSN is present.
3. Capture a consistent D1 export; hash and preserve immutable source artifact; populate all 32 table rows in the reconciliation manifest.
4. Resolve stable-key and FK dependency order; stage into isolated Neon only; produce before/after counts, reject/quarantine file, canonical checksums, FK/unique/sequence checks, and idempotent replay result.
5. Inventory source R2 and local archive independently; map and hash objects; verify private destination and `documents.object_key` links.
6. Demonstrate rollback and rerun safety on the isolated branch. Attach logs and exact source/target identifiers with secrets redacted.
7. Bot 13 independently reviews this exact artifact/commit. Bot 7 alone decides whether to run an import after the overall QA matrix is clean and Johnny's authorization is explicit.

## Gate result

**HOLD — no import authorized or executed.** This pack provides schema/bootstrap evidence and executable reconciliation templates only. Data migration completeness, D1 rows, R2 inventory, object transfer, preview Neon application state, and rollback remain unverified.
