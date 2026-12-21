# Beyond YAML

Use Node 24 or newer. Run `npm install --ignore-scripts`, then `npm run dev`. Open http://127.0.0.1:8000/. After edits, run `npm run build` in another terminal and refresh.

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
- Build, preview, commit and push to main. Only publish trusted files. Markdown and figures allow raw HTML. Hidden solutions are visible in the page source.

## First deployment

Commit the site to `main` first. The launcher publishes committed changes only. Run `npm run launch` in a terminal with GitHub CLI and Git configured. This creates the public hx9bit/beyond-yaml repository, enables Discussions and GitHub Pages, pushes main and watches the deployment. Subsequent pushes to main publish automatically.
