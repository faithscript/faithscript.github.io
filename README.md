# Portfolio

A small static portfolio and blog. No build step, no dependencies, no backend.

Pages: Home (projects, writing, experience), Writing (blog), Photography
(editorial gallery + full-size viewer), Résumé, plus a
`game/` placeholder for a future mini-game.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Any static file server works. Opening `index.html` directly will not, because the
blog loads `data/*.json` with `fetch`.

## Make it yours

- **Name, email, links, nav and page title:** the `SITE` object at the top of `site.js`. The
  header and footer on every page come from there, so it is the only place to edit them.
- **Intro, projects, experience:** `index.html` (the intro, projects and experience). The résumé link points at `resume.pdf` in this folder: replace that file to update it.
- **Status line on the home page:** `data/status.json`.
- **Blog:** add entries to `data/posts.json`. Fields: `id`, `title`, `preview`, `date`,
  `content`, and optional `draft: true` (hidden from lists) or `locked: true` (listed,
  text hidden). Body markup is one block per line: `## heading`, `### subheading`,
  `- list item`, `> caption`, `{{img:path}}`, `{{youtube:ID}}`, and fenced code blocks.
  Inline HTML is allowed in post text.
- **Photos:** put files in `images/web/` and add an entry to `data/photos.json` (title,
  caption, place, date, and the grid layout: `span`, `col`, `ratio`).
- **Colours and fonts:** the tokens at the top of `styles.css` (`--paper`, `--ink`,
  `--accent`, ...), light and dark. Fonts are Newsreader (reading and headlines) and Inter (small labels), self-hosted in `vendor/`.
  The site opens in dark mode; the toggle saves a visitor's choice in their browser.
- **Tally ("Make a mark") in the footer:** uses the free Abacus counter (no account). `KEY` in
  `tally.js` is this site's own counter, starting at zero. Change it to reset the count.
- **Mini-game:** see `game/README.md`.

## Deploy (free static hosting)

The repository root is the site. Options:

- **GitHub Pages:** enable Pages in the repo settings with *GitHub Actions* as the source;
  `.github/workflows/pages.yml` publishes on every push to `main`.
- **Cloudflare Pages / Netlify / Vercel:** point at the repo, no build command, output
  directory `/` (the root).

Everything is relative-pathed, so it works on a project subpath too.
