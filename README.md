# Living fishtank

[Visit the living fishtank](https://milpac.github.io/advent-of-slop-01-living-fishtank/), a browser aquarium for [Day 1 of Advent of AI Slop](https://advent-of-slop.quesma.com/day/1/). The planted tank is monochrome; only its inhabitants bring color. The red-finned Siamese fighting fish bursts into pursuit, and nearby fish dart away unharmed.

Choose **Add a fish**, pick a color, size and pattern, then **Add to tank**. The defaults work without changing anything. Fish stay until the page is reloaded. Use **Pause** for a still view; the tank starts paused when the browser requests reduced motion.

## Run locally

Use the Node version in `.nvmrc` and the pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
```

The Publish workflow builds and deploys `main` to GitHub Pages. `public/preview.png` is the 1200 × 630 sharing image.
