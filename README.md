# pungoyal.github.io

Shipped products portfolio for Puneet Goyal at [`www.vaari.dev`](https://www.vaari.dev) (`vaari.dev` and `pungoyal.github.io` redirect here) — a zero-dependency static site with per-product 1-slide briefs, WhatsApp-ready Open Graph cards, and an unlisted `4:5` mobile PDF deck (`/deck.pdf`).

## Structure

- `data/products.json` — product entries, owner links, and Umami analytics config (`stats.vaari.dev`)
- `src/styles.css` — site stylesheet
- `assets/shots/`, `assets/og/`, `assets/deck.pdf` — screenshots, OG PNGs, and unlisted PDF deck
- `scripts/build.mjs` — zero-dependency static site generator (`dist/`)
- `scripts/render-media.mjs` — Playwright renderer for `assets/og/*.png` and `assets/deck.pdf`

## Build

```sh
node scripts/build.mjs
```

To regenerate OG PNGs and `assets/deck.pdf` (requires Playwright):

```sh
node scripts/render-media.mjs
node scripts/build.mjs
```

## Deploy

Pull requests run the build check; pushing to `main` deploys `dist/` to GitHub Pages (`www.vaari.dev`) via `.github/workflows/pages.yml`.
