#!/usr/bin/env bash
set -euo pipefail

# Apply the reviewed master overlay from a separate, unpacked harness.
# Start from the verified local stack. Leave the child branch for review.
if [[ $# != 1 || ! -f "$1/AGENTS.md" ]]; then
  echo "Usage: bash scripts/plant-harness.sh <unpacked-master-harness>" >&2
  exit 64
fi

HARNESS_DIR=$(realpath -- "$1")
BASE=0253e55d1a9cd7205e189610b1636b5da49736e5
GOLDEN=ee395061a093ba321bfc586906fb4ef631e1085f
if [[ ! -d .git || "$(git branch --show-current)" != v2-trunk ||
      "$(git rev-parse HEAD)" != "$BASE" || -n "$(git status --porcelain -uall)" ]]; then
  echo "Run at the clean, pre-overlay v2-trunk root." >&2
  exit 65
fi
git merge-base --is-ancestor "$GOLDEN" "$BASE"
[[ "$(node -p 'process.versions.node.split(".")[0]')" == 26 ]]

# Use the checkout's strict Codex config, package pins, Eve checker and
# existing maintenance scripts. Never import the archive installer.
plans=docs/exec-plans/active
files=(
  .agent/PLANS.md .env.example AGENTS.md PROMPTS.md
  docs/ARCHITECTURE.md docs/R2-STORAGE.md docs/TECH_STACK_AND_ENV.md
  "$plans/01-ungate-integrated-experience.md"
  "$plans/02-prune-cloudflare-d1-vinext.md"
  "$plans/03-canonicalize-docs-and-promote.md"
  "$plans/04-performance-css-debloat-cache-components.md"
  "$plans/05-presigned-r2-music-deck-dynamic-og.md"
  "$plans/06-realtime-ssr-booth-cuesheet-playlist-import.md"
  "$plans/07-commercial-links-cmdk-automations-e2e.md"
  scripts/verify-pristine.mjs scripts/verify-flagship-polish.mjs
)
for file in "${files[@]}"; do
  [[ -f "$HARNESS_DIR/$file" && ! -L "$HARNESS_DIR/$file" && ! -L "$file" ]]
done
(
  cd "$HARNESS_DIR"
  sha256sum --check <<'GATES'
bef7874e3ab7083575d0d15e68d16373fd05f868d74380febbdc1c3ef6b5338b  scripts/verify-pristine.mjs
07709db53f6cdff631b1913130026b4775bf942aadd520d7501eb58c42b9bf7f  scripts/verify-flagship-polish.mjs
GATES
)

backup=$(mktemp -d ../djys-master-backup.XXXXXXXX)/before.bundle
git bundle create "$backup" --all
git bundle verify "$backup" >/dev/null
git switch -c local/djys-master-harness-v2 "$BASE"
for file in "${files[@]}"; do
  cp -- "$HARNESS_DIR/$file" "$file"
done
chmod +x scripts/verify-pristine.mjs scripts/verify-flagship-polish.mjs
git rm -- "$plans/04-next16-cache-presigned-r2-workflows.md"

npm ci
npm run typecheck
npm run verify:next
npm run verify:eve
git diff --check HEAD
echo "Local overlay ready for structural gate checks and review. Backup: $backup"
