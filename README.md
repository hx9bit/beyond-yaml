# Beyond YAML

[Visit Beyond YAML](https://hx9bit.github.io/beyond-yaml/)

Use Node 24 or newer. Run `npm install --ignore-scripts`, then `npm run dev`. Open http://127.0.0.1:8000/. After edits, run `npm run build` in another terminal and refresh.

## Protect main

After all three CI checks pass on a pull request, run `npm run protect:main` with jq, an authenticated GitHub CLI and repository admin access. This applies [the ruleset](.github/rulesets/main.json) to hx9bit/beyond-yaml immediately. It requires a PR and passing checks for the site build, Lean proofs and riddles, with zero external approvals for solo review.

Rerun the command to replace the same named ruleset with the local configuration. Keep its name stable to avoid creating another ruleset. Merging the JSON alone does not change GitHub settings.

## Publish a riddle

Create a folder under `content/riddles/` using lowercase letters, numbers and hyphens. The folder name becomes the URL. Folders sort in descending alphabetical order, so use a YYYY-MM-DD prefix for newest first.

Use [Outpost Zero](content/riddles/odd-squares/riddle.md) as a template. The first section is the public problem. Each subsequent level-two heading becomes a collapsible section in the order you write it.

```markdown
## Problem

[Question](problem.md)

## Hint

Try recording the first four rounds.

## Solution

[Explanation](solution.md)

## Lean source

[Proof](Proof.lean)
```

- Write each section directly in `riddle.md` or use a single Markdown link to a sibling `.md` or `.lean` file. Keep the problem’s plain-text `# Title` as its first line. Use `###` for subheadings inside a section.
- Inline Lean goes in a fenced code block. Linked Lean files are displayed as source. The website only displays code. CI checks changed standalone `.lean` files.
- Use `$N^2$` for inline math or put `$$` on separate lines around display math. KaTeX loads from jsDelivr.
- Add `banner.webp` for an optional wide image on both pages.
- Existing folders without `riddle.md` still use `problem.md`, optional `hint.md`, `solution.md` and optional `Proof.lean`.
- Put the full URL of a GitHub discussion in `discussion.txt` to collect replies in one thread. Otherwise the link opens a new discussion in the site repository.
- Only publish trusted files. Markdown and figures allow raw HTML. Hidden solutions are visible in the page source.

## Review and publish

1. Start from an updated main branch with `git switch main` and `git pull --ff-only`.
2. Run `git switch -c riddles/my-riddle`. Edit and preview with `npm run dev`.
3. Stage the intended files and commit. Run `npm run review` with GitHub CLI authenticated and Git push access to origin.
4. Open the printed pull request URL. Review **Files changed** and wait for **Build site** to pass. Commit fixes and rerun `npm run review` to update the same PR.
5. Merge on GitHub when satisfied. The push to main triggers GitHub Pages automatically.

## Repository setup

For a new repository only, `npm run setup` configures GitHub Pages and Discussions without pushing commits. The existing site is already configured.
