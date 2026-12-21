#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
repo=hx9bit/beyond-yaml
cli=(gh)
if ! gh --version >/dev/null 2>&1; then
  cli=(mise x gh@2.108.0 -- gh)
fi
github() { "${cli[@]}" "$@"; }
fail() { echo "$*" >&2; exit 1; }

github auth status --hostname github.com >/dev/null 2>&1 ||
  github auth login --hostname github.com --git-protocol https --web --scopes workflow
[[ $(github api user --jq .login) == hx9bit ]] || fail "Switch GitHub CLI to hx9bit first."
if [[ ! -e .git || ! -f .git/HEAD ]]; then
  git init -b main
fi
[[ $(git branch --show-current) == main ]] || fail "Expected main."
origin=$(git remote get-url origin 2>/dev/null || true)
url=https://github.com/$repo.git
[[ -z $origin || $origin == "$url" ]] || fail "Unexpected origin. Check git remote -v."
npm install --ignore-scripts --no-audit --no-fund
npm run build
if ! git rev-parse --verify HEAD >/dev/null 2>&1; then
  git diff --cached --quiet || fail "Review staged files before launching."
  git add .github/workflows/pages.yml .gitignore README.md about.md build.mjs content/riddles/odd-squares/{problem.md,hint.md,solution.md,Proof.lean,banner.webp} favicon.svg logo.svg package.json package-lock.json style.css launch.sh
  git commit -m "Launch Beyond YAML with the Outpost Zero riddle"
fi
if [[ -z $origin ]]; then
  github repo create "$repo" --public
  git remote add origin "$url"
fi
[[ $(github repo view "$repo" --json visibility --jq .visibility) == PUBLIC ]] || fail "Expected a public repository."
github repo edit "$repo" --enable-discussions
if ! github api "repos/$repo/pages" --silent 2>/dev/null; then
  github api --method POST "repos/$repo/pages" -f build_type=workflow --silent
fi
[[ $(github api "repos/$repo/pages" --jq .build_type) == workflow ]] || fail "Select GitHub Actions in Pages settings."
git -c credential.helper= -c "credential.helper=!${cli[*]} auth git-credential" push -u origin main
for attempt in {1..15}; do
  sleep 4
  run=$(github run list -R "$repo" --commit "$(git rev-parse HEAD)" --json databaseId --jq '.[0].databaseId // empty')
  if [[ -n $run ]]; then
    github run watch "$run" -R "$repo" --exit-status
    github api "repos/$repo/pages" --jq .html_url
    exit 0
  fi
done
fail "Check https://github.com/$repo/actions for deployment status."
