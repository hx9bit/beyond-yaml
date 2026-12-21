# Beyond YAML

Use Node 24 or newer. Run `npm install --ignore-scripts`, then `npm run dev`. Open http://127.0.0.1:8000/. After edits, run `npm run build` in another terminal and refresh.

## Publish a riddle

Create a folder under `content/riddles/` using lowercase letters, numbers and hyphens. The folder name becomes the URL. Folders sort in descending alphabetical order, so use a YYYY-MM-DD prefix for newest first.

- Start `problem.md` with a plain-text H1 such as `# A square of dots`.
- Write the explanation in `solution.md`. Use `$N^2$` for inline math or put `$$` on separate lines around display math. KaTeX loads from jsDelivr.
- Optionally add `hint.md`, `banner.webp` (a wide image for both pages), and `Proof.lean` (displayed as text only).
- Put the full URL of a GitHub discussion in `discussion.txt` to collect replies in one thread. Otherwise the link opens a new discussion in the site repository.
- Build, preview, commit and push to main. Only publish trusted files. Markdown and figures allow raw HTML. Hidden solutions are visible in the page source.

## First deployment

Run `npm run launch` in a terminal with GitHub CLI and Git configured. This creates the public hx9bit/beyond-yaml repository, enables Discussions and GitHub Pages, pushes main and watches the deployment. Subsequent pushes to main publish automatically.
