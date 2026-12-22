#!/usr/bin/env bash
set -euo pipefail

# Vercel CLI uploads exclude .git, so production CLI builds need the commit SHA
# supplied explicitly. Do not rely on a leftover .release-sha marker.
sha="$(git rev-parse HEAD)"
exec vercel deploy --prod --scope make-it-happen-ent-llc --build-env "DJYS_RELEASE_COMMIT=${sha}" "$@"
