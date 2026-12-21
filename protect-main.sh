#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

readonly endpoint="repos/hx9bit/beyond-yaml/rulesets"
readonly ruleset=".github/rulesets/main.json"

find_branch_ruleset() {
  local name
  name=$(jq -er '.name' "$ruleset")

  gh api "$endpoint?includes_parents=false" --paginate --slurp |
    jq -r --arg name "$name" '
      [.[][] | select(.name == $name)] |
      if length == 0 then empty
      elif length == 1 and .[0].target == "branch" then .[0].id
      else error("Conflicting GitHub rulesets named " + $name)
      end'
}

protect_main_branch() {
  local id
  id=$(find_branch_ruleset)

  if [[ -n $id ]]; then
    gh api --method PUT "$endpoint/$id" --input "$ruleset"
  else
    gh api --method POST "$endpoint" --input "$ruleset"
  fi
}

protect_main_branch
