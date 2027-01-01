# Brief for Claude Code: rebuild my portfolio

Paste this into Claude Code from the root of this repo (or point it at this file:
"Read CLAUDE-CODE-BRIEF.md and follow it").

---

I'm a product designer rebuilding my personal portfolio, previously on Framer. All the copy is in
`/content` and every image is listed in `/assets/asset-manifest.json`. I know front-end basics
but I'm not a developer, so explain decisions briefly and keep the setup simple.

## Stack

- React 19 + Vite, React Router for pages. Static output only: no server, no database, no login.
- Hosted on Vercel (free Hobby plan) from a private GitHub repo. Add a `vercel.json` with a
  rewrite so deep links work, plus a permanent redirect from
  `/project/background-search-platform-product-design` to `/project/identityfinders-brand-design`.
- Keep the old URL paths (`/about`, `/project/<slug>`) so existing links keep working.
- Read content from the Markdown files in `/content` at build time (frontmatter = structured
  data, body = page copy). Editing copy should only ever mean editing those files.
  Conventions used in the files:
  - `![alt](path "caption")` = figure with caption; no title = no caption.
  - `<!-- gallery: … -->` … `<!-- /gallery -->` = a group of images shown together, in order.
  - `> *Confidentiality Notice…*` = render as a notice component, not a quote.
  - `<!-- TODO … -->` comments are notes for me. Never render them. List them for me at the end.
- Dependencies: keep them to a minimum. Tell me before adding anything beyond React, React
  Router, Vite and a Markdown/frontmatter parser, and why.
- Later, optional: prerender each page to static HTML so every case study gets its own social
  preview card. Not needed for the first version, but don't design yourself out of it.

## Design foundations

- Follow Material Design 3 *principles* — type scale, 4/8px spacing grid, 48×48px minimum touch
  targets, state layers for hover/focus/pressed, visible focus rings, restrained elevation — but
  implement them as our own CSS custom properties (design tokens). Don't install MUI or another
  component library: it would impose its own look and fight the typography.
- Put all tokens in one file (colour, type, spacing, radius, motion) so the look can be changed
  in one place.
- Light and dark mode via `prefers-color-scheme`.
- Fonts from Google Fonts:
  - **Lustria** for headings. It only has one weight (400), so build hierarchy with size, spacing
    and colour, never faux-bold.
  - A sans-serif for body and UI: start with **Figtree**; I may swap it later (alternatives to
    try: Public Sans, Instrument Sans). Make the swap a one-line change.
- Give it a considered, non-template look: avoid identical rounded cards everywhere, all-caps
  eyebrow labels, and fade-in-on-scroll animations on every section. One memorable element is
  enough. Propose a short design direction (palette of 4–6 colours, type scale, layout sketch)
  and check it with me before building pages.

## Pages

- **Home** (`/`): intro + portrait, tools, work cards (`#case-study`), experience (`#experience`),
  FAQ (`#faq`). Card data comes from each case study's frontmatter. The food-waste card is
  "coming soon": shown once, not clickable.
- **About** (`/about`).
- **Case study** template (`/project/:slug`): title, optional hero + facts grid, body, "next"
  link. The 16-image journey on the Constant Change page needs a proper stepper or carousel with
  captions, not a wall of images.
- **404** page that helps people get back to the work.
- Header with nav + CV link, footer from `content/site.md`.

## Images

I'll add images later. Build an image component that:
- reserves space using the width/height in the manifest (no layout shift),
- shows a neutral placeholder with the alt text when the file is missing (handle the load
  error), so the site looks intentional before images arrive,
- lazy-loads below-the-fold images.

`node scripts/download-assets.mjs` downloads the originals from the old Framer site into
`public/images/` — run it when I say so, not automatically. Later, add an image-optimisation
step (resized WebP/AVIF) if it doesn't complicate things.

## Quality bar

- WCAG 2.2 AA: semantic HTML, one copy of each piece of content in the page (the old Framer site
  duplicated everything per breakpoint), skip link, alt text from the content files, FAQ built
  with native `<details>/<summary>`, `prefers-reduced-motion` respected.
- Responsive from 320px up. Body text line length under ~75 characters.
- Per-page `<title>` and meta description from frontmatter.
- No analytics or cookies for now (the old site had Google Tag Manager). Ask me first if that
  changes — UK rules require a cookie banner for most analytics.

## Security

- Never commit secrets or API keys. The site shouldn't need any.
- Turn on Dependabot alerts (add `.github/dependabot.yml`).
- Add a `.gitignore` for `node_modules`, `dist`, `.env*`, `.vercel`.

## How to work

1. Scaffold the project and show me it running locally (`npm run dev`).
2. Propose the design direction; wait for my OK.
3. Build layout and pages, one at a time, telling me what to look at.
4. Finish with: how to deploy to Vercel, and the full list of TODOs from the content files.
