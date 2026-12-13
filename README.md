# pungoyal.github.io

Shipped products portfolio for Puneet Goyal — built as a zero-dependency static
site with per-product 1-slide briefs, WhatsApp-optimized Open Graph cards, and
a `4:5` mobile PDF deck (`deck.pdf`).

## Build

```sh
node scripts/build.mjs          # builds dist/ from data/products.json
```

To regenerate Open Graph PNGs (`assets/og/*.png`) and the `4:5` WhatsApp PDF
deck (`assets/deck.pdf`) using Playwright:

```sh
node scripts/render-media.mjs
node scripts/build.mjs
```

Pushing to `main` deploys `dist/` to GitHub Pages via `.github/workflows/pages.yml`.
