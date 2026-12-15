#!/usr/bin/env bash
set -euo pipefail

# Archives legacy main as a tag and creates a zero-conflict tree-replacement branch
# whose file tree is 100% byte-identical to origin/v2-trunk while keeping origin/main as first parent.

TRUNK_BRANCH="${1:-v2-trunk}"
PROMOTE_BRANCH="promote-v2-to-main"
ARCHIVE_TAG="archive/legacy-main-$(date -u +%Y-%m-%d)"

git fetch origin --prune

echo "==> 1. Verifying ${TRUNK_BRANCH} passes all pristine gates before promotion..."
git switch "${TRUNK_BRANCH}"
git pull --ff-only origin "${TRUNK_BRANCH}"
node scripts/verify-pristine.mjs
npm run verify
npm run verify:eve
npm run build

echo "==> 2. Tagging current origin/main as ${ARCHIVE_TAG}..."
git tag -f "${ARCHIVE_TAG}" origin/main
git push origin "${ARCHIVE_TAG}"

echo "==> 3. Building conflict-free tree-replacement commit from origin/${TRUNK_BRANCH}..."
NEW_SHA="$(git commit-tree "origin/${TRUNK_BRANCH}^{tree}" \
  -p origin/main \
  -p "origin/${TRUNK_BRANCH}" \
  -m "chore: promote pristine ${TRUNK_BRANCH} (CinemaHome + Neon + Clerk + R2 S3) to main")"

git branch -f "${PROMOTE_BRANCH}" "${NEW_SHA}"
git push -u origin "${PROMOTE_BRANCH}" --force-with-lease

echo "==> Done! Open and merge the PR from ${PROMOTE_BRANCH} -> main:"
echo "    gh pr create --base main --head ${PROMOTE_BRANCH} --title 'Promote pristine v2-trunk to main' --body 'Replaces legacy main tree with verified v2-trunk. Legacy main archived at tag ${ARCHIVE_TAG}.'"
