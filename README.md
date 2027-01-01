# Portfolio content package

Everything from the old Framer site (fortuitous-exercise-005691.framer.app), restructured for a
React rebuild with Claude Code.

## What's in here

| Path | What it is |
|---|---|
| `CLAUDE-CODE-BRIEF.md` | The brief to give Claude Code: stack, design foundations, pages, quality bar |
| `content/site.md` | Global content: name, links, nav, footer, experience, tools, FAQ |
| `content/home.md`, `content/about.md` | Page copy |
| `content/case-studies/*.md` | One file per case study; frontmatter also drives the homepage cards |
| `assets/asset-manifest.json` | All 63 images: target path, alt text, size, original Framer URL |
| `scripts/download-assets.mjs` | Downloads the originals into `public/images/` (run locally) |
| `spec/intent/PORT-001-portfolio-rebuild/intent.md` | A short intent doc, SDD-style |

Copy is verbatim from the old site, minus the duplicated breakpoint copies. Nothing was
rewritten; issues are flagged with `<!-- TODO -->` comments. Search for `TODO` to see them all.

## Before you publish: content to-dos

- Add your Elsevier role; end-date LexisNexis; resolve the Sep 2021 vs Aug 2022 start date.
- Change present-tense LexisNexis work to past tense.
- Confidentiality: remove or generalise the bundled-subscription line in "Designing Through
  Constant Change"; re-check any unreleased Nexis+ AI detail.
- Copy the six FAQ answers from the Framer editor (they weren't extractable).
- Pick one title for the IdentityFinders project (card and page disagree).
- "Five core areas" vs four listed in "Designing with AI as a Partner".
- Name the three unlabelled tool logos; fill in TODO alt text.
- Decide whether case studies should appear in search results (old site hid them).

## Setup steps

1. **GitHub** (github.com/gretsch918): create a new **private** repository, e.g. `portfolio`.
   Turn on two-factor authentication if it isn't already.
2. **Local**: clone it, unzip this package into it, open the folder in Claude Code and give it
   `CLAUDE-CODE-BRIEF.md`. Claude Code can handle the git commands for you.
3. **Vercel**: sign up with "Continue with GitHub" → Add New Project → import `portfolio`.
   Vite is detected automatically; click Deploy. Turn on two-factor authentication.
4. **Domain**: in Vercel → Project → Settings → Domains, add `chaoningcheng.com` and copy the
   DNS records it shows into your registrar. Delete the old Framer records. Turn on registrar lock.
5. **Framer**: once the new site is live and the images are downloaded, make sure nothing is set
   to auto-renew.
