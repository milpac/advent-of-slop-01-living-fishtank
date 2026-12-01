# Living fishtank

[Visit Stillwater Drawing Club](https://milpac.github.io/advent-of-slop-01-living-fishtank/), a browser aquarium for [Day 1 of Advent of AI Slop](https://advent-of-slop.quesma.com/day/1/). The planted tank is monochrome; only its inhabitants bring color. Watch the red-finned Siamese fighting fish give gentle chase.

Choose **Draw a fish**, trace its silhouette facing right, then add freehand markings. Choose its color, size, eye and tail, and **Release fish**. Mouse, touch, pen and keyboard work on the pad. Drawings stay in the current tank until the page is reloaded; nothing is uploaded. Use **Pause motion** for a still view. The tank starts paused when the browser requests reduced motion.

## Run locally

Use the Node version in `.nvmrc` and the pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
```

The Publish workflow builds and deploys `main` to GitHub Pages. `public/preview.png` is the 1200 × 630 sharing image.
