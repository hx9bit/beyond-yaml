#!/usr/bin/env bash
set -euo pipefail

readonly repository="hx9bit/beyond-yaml"
readonly remote_url="https://github.com/$repository.git"
readonly pages_endpoint="repos/$repository/pages"

main() {
  cd "$(dirname "$0")"
  check_local_repository
  authenticate
  build_site
  configure_github_repository
  configure_pages
  push_site
  watch_deployment
}

fail() {
  echo "$*" >&2
  exit 1
}

authenticate() {
  gh --version >/dev/null 2>&1 ||
    fail "GitHub CLI (gh) is required. Install it and make sure gh --version works."

  if ! gh auth status --hostname github.com >/dev/null 2>&1; then
    gh auth login --hostname github.com --git-protocol https --web --scopes workflow
  fi

  local owner=${repository%%/*}
  [[ $(gh api user --jq .login) == "$owner" ]] ||
    fail "Switch GitHub CLI to $owner first."
}

check_local_repository() {
  [[ -e .git ]] || fail "Initialize Git in the site directory first."
  git rev-parse --verify HEAD >/dev/null 2>&1 ||
    fail "Commit the site to main before launching."

  [[ $(git branch --show-current) == main ]] || fail "Expected main."

  local origin
  origin=$(git remote get-url origin 2>/dev/null || true)
  [[ -z $origin || $origin == "$remote_url" ]] ||
    fail "Unexpected origin. Check git remote -v."
}

build_site() {
  npm install --ignore-scripts --no-audit --no-fund
  npm run build
}

configure_github_repository() {
  if ! git remote get-url origin >/dev/null 2>&1; then
    gh repo create "$repository" --public
    git remote add origin "$remote_url"
  fi

  [[ $(gh repo view "$repository" --json visibility --jq .visibility) == PUBLIC ]] ||
    fail "Expected a public repository."

  gh repo edit "$repository" --enable-discussions
}

configure_pages() {
  if ! gh api "$pages_endpoint" --silent 2>/dev/null; then
    gh api --method POST "$pages_endpoint" -f build_type=workflow --silent
  fi

  [[ $(gh api "$pages_endpoint" --jq .build_type) == workflow ]] ||
    fail "Select GitHub Actions in Pages settings."
}

push_site() {
  # Scope the credential override to this push.
  git -c credential.helper= \
      -c "credential.helper=!gh auth git-credential" \
      push -u origin main
}

watch_deployment() {
  local commit run_id attempt
  commit=$(git rev-parse HEAD)

  # Actions may take up to a minute to list the new run before we can watch it.
  for attempt in {1..15}; do
    sleep 4
    run_id=$(gh run list -R "$repository" --commit "$commit" \
      --json databaseId --jq '.[0].databaseId // empty')

    if [[ -n $run_id ]]; then
      gh run watch "$run_id" -R "$repository" --exit-status
      gh api "$pages_endpoint" --jq .html_url
      return
    fi
  done

  fail "Check https://github.com/$repository/actions for deployment status."
}

main
