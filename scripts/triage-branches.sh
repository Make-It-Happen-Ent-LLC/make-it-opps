#!/usr/bin/env bash
set -euo pipefail

# Fingerprints all remote branches by homepage architecture + backend capability.
# Read-only by default. Pass --sweep-merged-into-main ONLY AFTER v2-trunk has replaced main.

MODE="${1:---report}"

git fetch origin --prune

printf "%-12s | %-8s | %-20s | %-24s | %s\n" "DATE" "SHA" "HOME COMPONENT" "STACK CAPABILITIES" "BRANCH"
printf -- "------------------------------------------------------------------------------------------------------------\n"

while IFS=$'\t' read -r sha date branch; do
  [[ "${branch}" == "HEAD" ]] && continue
  if [[ "${branch}" == dependabot/* ]]; then
    printf "%-12s | %-8s | %-20s | %-24s | %s\n" "${date}" "${sha:0:8}" "(dependabot)" "-" "${branch}"
    continue
  fi
  home="$(git show "${sha}:app/page.tsx" 2>/dev/null | grep -oE 'CinemaHome|MIHReferenceHome|NomaJourney|PerformanceJourney' | head -n1 || true)"
  stack="D1"
  git cat-file -e "${sha}:db/neon-schema.ts" 2>/dev/null && stack="Neon"
  git cat-file -e "${sha}:lib/neon-site-editor.ts" 2>/dev/null && stack="${stack}+Editor"
  git cat-file -e "${sha}:agents/customer/agent.ts" 2>/dev/null && stack="${stack}+Eve"
  git cat-file -e "${sha}:lib/firecrawl-leads.ts" 2>/dev/null && stack="${stack}+Firecrawl"
  printf "%-12s | %-8s | %-20s | %-24s | %s\n" "${date}" "${sha:0:8}" "${home:-other}" "${stack}" "${branch}"
done < <(git for-each-ref --sort=-committerdate --format='%(objectname)	%(committerdate:short)	%(refname:lstrip=3)' refs/remotes/origin)

if [[ "${MODE}" == "--sweep-merged-into-main" ]]; then
  REPO="$(gh repo view --json nameWithOwner -q .nameWithOwner)"
  CURRENT="$(git branch --show-current)"
  echo ""
  echo "==> Sweeping closed Dependabot PRs and branches merged into origin/main..."
  gh pr list -R "${REPO}" --state open --author "app/dependabot" --json number -q '.[].number' \
    | xargs -r -I{} gh pr close -R "${REPO}" {} --delete-branch

  gh pr list -R "${REPO}" --state merged --limit 500 --json headRefOid -q '.[].headRefOid' | sort -u > /tmp/djys_merged_oids.txt
  gh pr list -R "${REPO}" --state open   --limit 500 --json headRefName -q '.[].headRefName' | sort -u > /tmp/djys_open_names.txt
  : > /tmp/djys_delete_list.txt

  while IFS=$'\t' read -r sha branch; do
    [[ "${branch}" == "HEAD" || "${branch}" == "main" || "${branch}" == "v2-trunk" || "${branch}" == "${CURRENT}" ]] && continue
    if [[ "${branch}" == dependabot/* ]]; then
      echo "${branch}" >> /tmp/djys_delete_list.txt
    elif (git merge-base --is-ancestor "${sha}" origin/main || grep -Fxq "${sha}" /tmp/djys_merged_oids.txt) \
         && ! grep -Fxq "${branch}" /tmp/djys_open_names.txt; then
      echo "${branch}" >> /tmp/djys_delete_list.txt
    fi
  done < <(git for-each-ref --format='%(objectname)	%(refname:lstrip=3)' refs/remotes/origin)

  COUNT="$(wc -l < /tmp/djys_delete_list.txt | tr -d ' ')"
  echo "    Deleting ${COUNT} merged/dependabot remote branches in batches of 15..."
  if (( COUNT > 0 )); then
    sort -u /tmp/djys_delete_list.txt | tr '\n' '\0' | xargs -0 -n 15 git push origin --delete
  fi
  gh api -X PATCH "repos/${REPO}" -F delete_branch_on_merge=true >/dev/null
  echo "    Enabled GitHub auto-delete head branches on merge."
fi
