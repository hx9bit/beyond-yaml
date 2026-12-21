# Pull request checks

Three jobs run independently on pull requests to main.

- **Build site** runs a clean install and builds the entire site.
- **Verify Lean proofs** checks each added, modified or renamed standalone `.lean` file with Lean 4.19.0. Warnings, including `sorry`, fail the check. Inline examples and unchanged files are skipped.
- **Validate riddles** checks each surviving folder affected by the PR, including both sides of renames. Each riddle needs a title, a problem statement and exactly one nonempty Solution section. Linked sections must resolve. KaTeX parses the formulas recognized by the site.

To run the content checks locally, install the validator dependency with `npm install --no-save --ignore-scripts katex@0.16.22` and run `git diff --no-renames --name-only -z main...HEAD -- content/riddles/ | node scripts/validate-riddles.mjs` on your committed branch. To check one proof, run `lean -DwarningAsError=true content/riddles/odd-squares/Proof.lean`.
