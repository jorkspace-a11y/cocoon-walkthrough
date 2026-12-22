# AGENTS.md

Read this file, then DESIGN_SYSTEM.md, COMPONENTS.md, CHANGELOG.md and QA.md, before you change anything in this repository.

## What this is

The sales site for the Cocoon villas (Kokoon and Elegant Cocoon) at K-Club Ubud, Bali.
Source: `landing/` (Vite, React 19, Tailwind 4, motion/react, TypeScript).

- Production: https://k-club-cocoon.pages.dev/ (Cloudflare) and the GitHub Pages copy of `index.html` on `main`.
- Previews: `preview.html` on `main`, served at https://jorkspace-a11y.github.io/cocoon-walkthrough/preview.html?v=NN.
  Older previews are kept as `preview-v21.html` and `preview-v22.html`.

## The visual authority

The live production site is the design benchmark. Its source is branch `modules-v7` at commit `b6c5487`
("Remove the render note from the footer"), published as `main` 19d7025.

Do not introduce new visual concepts. Every change from the original must solve a specific problem you can show
(a measurement, a screenshot, a wrong figure). Record the problem in CHANGELOG.md before you call the change done.
The protected design register is in DESIGN_SYSTEM.md.

## Branches

| Branch | What it holds | Rule |
| --- | --- | --- |
| `main` | Production `index.html`, previews, bundles in `opening/`, assets | Only built files and assets. Never source. |
| `modules-v7` | V21 source: the original sections, the v19 investment simulator, the v20/v21 cinema hero | Rollback. Do not move it. |
| `v22` | V22 source (the rebuilt sections the client rejected) | Kept for reference only. |
| `v23` | Current work: original sections plus the technical gains of V22 | Work here. |

## Hard rules from the client

- Never overwrite production (`index.html` on `main`, the Cloudflare project) without the client's explicit go.
- No em dashes. No marketing filler words. No helper lines under headings, no captions, no notes under blocks.
- No purple gradients, glow, glassmorphism, identical cards, cursor badges (OPEN, DRAG, ZOOM), instruction badges.
- Never show a future calendar date. Future points read "In N days", "In 6 months", "At delivery".
- Never announce prices, timelines or returns without a dated K-Club or Kibarer source. Never use "up to 16.97% projected ROI".
- Never use the same photo twice on the page.
- Write "the wellness", never "Gray Wellness".
- The phone view must be right at 360, 390 and 430 px wide before any delivery.
- The site's own Reduce motion button decides the calm version (`html[data-reduced-motion]`), not the operating system setting.
- No AI generated replacement villas or interiors. Upscaling only where it keeps the architecture unchanged.

## Build and publish a preview

```bash
cd landing
npx tsc -b
PREVIEW=1 npx vite build --outDir dist-preview   # the preview build posts the enquiry form to https://preview.invalid
```

Then copy `dist-preview/index.html` to the repo root as `preview.html` and `dist-preview/opening/*` into `opening/`,
and commit only those files (plus any new asset folders) to `main`. Keep `preview-v21.html` and `preview-v22.html`.
Each push to `main` also runs the "Publish Cocoon" workflow; production only changes if `index.html` changes.

## Going live (only on the client's go)

Prerender (`landing/prerender.mjs`), `npm run build`, copy `dist/index.html` to `index.html` and `dist/opening/*` to `opening/`,
commit to `main`, push.

## Data

`landing/src/property.ts` is the single source for villa sizes, unit counts, launch and delivery prices, photos and rooms.
Live prices and availability come from K-Club (`landing/src/components/Prices.tsx`). The FAQ (`landing/src/faq.ts`)
reads its figures from `property.ts`. See DESIGN_SYSTEM.md, "Verified figures".

## Before you hand anything over

Run the checks in QA.md, update CHANGELOG.md and QA.md, and say plainly what was researched and what was built.
