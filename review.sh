#!/usr/bin/env bash
set -euo pipefail

fail() {
  echo "$*" >&2
  exit 1
}

main() {
  local branch
  branch=$(git branch --show-current)
  [[ -n $branch && $branch != main ]] ||
    fail "Switch to a feature branch first (git switch -c my-change)."
  [[ -z $(git status --porcelain) ]] ||
    fail "Commit or stash your changes before requesting review."

  gh --version >/dev/null 2>&1 || fail "Install GitHub CLI (gh) first."
  gh auth status --hostname github.com >/dev/null || fail "Run gh auth login first."
  npm run build

  # Always name the destination explicitly, regardless of upstream settings.
  git push --set-upstream origin "HEAD:refs/heads/$branch"
  open_pull_request "$branch"
}

open_pull_request() {
  local branch=$1 existing
  existing=$(gh pr list --base main --head "$branch" --state open \
    --json url --jq '.[0].url // empty')

  if [[ -n $existing ]]; then
    echo "Updated $existing"
  else
    gh pr create --base main --head "$branch" --fill
  fi
}

main
