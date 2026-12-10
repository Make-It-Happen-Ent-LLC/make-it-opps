#!/usr/bin/env bash
set -euo pipefail

# Run from the package root even if invoked by a workspace tool.
cd "$(dirname "$0")/.."

# This is a local compile-only verification, not a Vercel build or model call.
unset VERCEL
export DJYS_EVE_ENABLED=false
export OMNIROUTE_BASE_URL=https://compile-only.invalid/v1
export OMNIROUTE_API_KEY=compile-placeholder
export OMNIROUTE_MODEL=compile-placeholder

# The workspace build writes the service topology only with eve 1.0.0-rc.3.
eve build --skip-sandbox-prewarm
for member in customer operations; do
  ( cd "agents/$member" && eve build --skip-sandbox-prewarm )
done

node scripts/check-eve-tooling.mjs
