# AGENTS.md

Read this file, then PROJECT.md, DESIGN_SYSTEM.md, COMPONENTS.md, CHANGELOG.md, QA.md and QA_REPORT.md, before you change anything in this repository.

## What this is

The sales site for the Cocoon villas (Kokoon and Elegant Cocoon) at K-Club Ubud, Bali.
Source: `landing/` (Vite, React 19, Tailwind 4, motion/react, TypeScript).

- Production: https://k-club-cocoon.pages.dev/ (Cloudflare) and the GitHub Pages copy of `index.html` on `main`.
- Previews: `preview.html` on `main`, served at https://jorkspace-a11y.github.io/cocoon-walkthrough/preview.html?v=NN.
  Older previews are kept as `preview-v21.html`, `preview-v22.html`, `preview-v24.html`, `preview-v25.html`, `preview-v26.html` and `preview-v27.html`.
- The Atelier (28 Dec 2026): `preview.html?v=29&atelier` opens the site beside the list of its sections, to move, hide
  and annotate them live (branch `atelier`). Preview builds only; production never carries it. See COMPONENTS.md and CHANGELOG.md.

## The visual authority

The original production site is the design benchmark: branch `modules-v7` at commit `b6c5487`
("Remove the render note from the footer"), published as `main` 19d7025 until 22 Dec 2026. On 22 Dec 2026 V23c
(the original sections plus the approved V23 fixes) went live from branch `v23`. On 23 Dec 2026 V26 (V24 devices,
V25 film, V26 native video hero) went live from branch `v26`. V27 (the logo centred over the film in the Wellness
frame, Explore more) is a preview on branch `v27`, waiting for the client's visual approval.

The Resort master plan is locked, with its floating photo preview over the aerial. The client rejected a version
that moved the preview beside the index. On 23 Dec 2026 the client asked for the phone and tablet behaviour to be
fixed (V24): the same floating card, fitted to the map. Read "Resort master plan (locked)" in DESIGN_SYSTEM.md before
touching it, and run its QA.md check for all eight places by mouse and by touch.

Do not introduce new visual concepts. Every change from the original must solve a specific problem you can show
(a measurement, a screenshot, a wrong figure). Record the problem in CHANGELOG.md before you call the change done.
The protected design register is in DESIGN_SYSTEM.md.

## Repository layout (on `main`)

| Path | What it is |
| --- | --- |
| `landing/` | Source of the home page (Vite, React). Cloudflare rebuilds it on every push to `main`. |
| `index.html`, `opening/` | Built home page and its bundles, served by GitHub Pages. `opening/` keeps only the bundles a page uses. |
| `preview.html`, `preview-v21.html`, `preview-v22.html`, `preview-v24.html`, `preview-v25.html`, `preview-v26.html`, `preview-v27.html` | Review copies (no index, enquiry form disabled). `preview.html` is the newest. |
| `aerial/` | Hero film frames up to V24 (`hd/`, `m/`, phone slices `hd/s/`). Still used by production and by the closing section's background. |
| `films/` | Hero films: `loop/` (V26, the looped videos and posters the live hero plays, made by `landing/scripts/hero-film.py`), `journey/` (V25 frames, only for `preview-v25.html`), `aerial/top-*` (V20 to V24 still), `hero/`. |
| `assets/`, `photos/`, `views/` | Photos, plans, panoramas used by the pages. |
| `atelier/` | The 13 block pictures of the Atelier board (preview only). |
| `model/`, `elegant.html` and the root `*.js` / `*.css` | The 3D model page and the older walkthrough pages. Still linked from the site. |
| `feel/` | The FEEL by K-Club page (separate project, shares the repository). |
| `AGENTS.md`, `PROJECT.md`, `DESIGN_SYSTEM.md`, `COMPONENTS.md`, `CHANGELOG.md`, `QA.md`, `QA_REPORT.md` | Project docs. Read before any change. |

## Branches

| Branch | What it holds | Rule |
| --- | --- | --- |
| `main` | Production: `landing/` source, the built `index.html`, previews, bundles in `opening/`, assets | Every push rebuilds Cloudflare from `landing/` here, so only validated source goes on `main`. |
| `modules-v7` | V21 source: the original sections, the v19 investment simulator, the v20/v21 cinema hero | Rollback. Do not move it. |
| `v22` | V22 source (the rebuilt sections the client rejected) | Kept for reference only. |
| `v23` | V23c: original sections plus the technical gains of V22. Live 22 to 23 Dec 2026, the rollback for V26. | Do not move it. |
| `v24` | V23c plus the V24 device corrections (master plan on phones and tablets, 44 px touch targets). Preview `preview-v24.html`. | Included in `v25`. Do not move it. |
| `v25` | V24 plus the V25 hero (the client's top-down film as scroll-driven frames, 23 Dec). Preview `preview-v25.html`. | Included in `v26`. Do not move it. |
| `v26` | V25 film as one native video in the Scroll Expansion Hero frame. Live since 23 Dec 2026 (`main` `550b91f`). | The rollback for V27. Do not move it. |
| `v27` | V26 plus the V27 hero: the lockup centred over the film in the Wellness frame, Explore more. Preview `preview-v27.html`. | Included in `atelier`. Do not move it. |
| `atelier` | V27 plus the Atelier board (preview builds only, `?atelier`). Preview `preview.html?v=29&atelier`. | Work here, merge into `main` to release once the client says go (the page is V27 without `?atelier`). |

Six old work branches were fully merged into `main`. The client deleted `a11y-psi`, `geo-v6`, `interactive-v4`,
`perf-agents` and `preview-redesign` on 23 Dec 2026; `codex/house-preview` (6a100bf) was still there at the last
check and can go too. The container's GitHub access cannot delete branches; the client deletes them on github.com.

A preview goes on `main` as `preview.html` plus its new files in `opening/` only (never `landing/`), from a worktree
of `origin/main`, so production keeps building from the same source.

## V28 (29 Dec 2026, preview)

Branch `v28`. `landing/src/App.tsx` renders the V28 page from `landing/src/v28/` (Nav28, Hero28, Story28, Villa28 ×2,
Scheme28 with MeshBg, Ask28 with Dock, Foot28, Waves) and `v28.css`. Content (places, villa shots, plan cameras,
payment scheme) is in `landing/src/v28/data.ts`; photos in `assets/v28/` (thumbnails in `assets/v28/t/`).
Never add the refused sunset renders there. The payment plan is from the financing brochure in project files
(17 Dec 2026); the €150,000 / €499,000 example on K-Club's site is the Biohacking Residence's, not the Cocoons'.

V29 (29 Dec 2026, preview `preview.html?v=31`, same branch): films and new photos in `assets/v29/` (named `v29/<file>`
in data.ts; a film entry carries its seconds), Film.tsx, the loading curtain in Hero28, "Be part of K-Club Ubud" with
dated figures. From the Kokoon walkthrough use only 0 to 2.3 s and 6 to 24.5 s (in between and after: the villa on its
stone wall, refused).

## Hard rules from the client

- Never overwrite production (`main`, the Cloudflare project) without the client's explicit go.
- No em dashes. No marketing filler words. No helper lines under headings, no captions, no notes under blocks.
- No purple gradients, glow, glassmorphism, identical cards, cursor badges (OPEN, DRAG, ZOOM), instruction badges.
  One exception the client asked for (V27): the Wellness liquid glass Explore more button in the hero.
- Never show a future calendar date. Future points read "In N days", "In 6 months", "At delivery".
- Never announce prices, timelines or returns without a dated K-Club or Kibarer source. Never use "up to 16.97% projected ROI".
- Never use the same photo twice on the page.
- Write "the wellness", never "Gray Wellness".
- The phone view must be right at 360, 390 and 430 px wide before any delivery.
- The site's own Reduce motion button decides the calm version (`html[data-reduced-motion]`), not the operating system setting.
- No AI generated replacement villas or interiors. Upscaling only where it keeps the architecture unchanged.
- Hero film (V25, V26): the client's own top-down film, used as supplied at 720p. The client chose no upscale (23 Dec).
  Do not swap, regenerate or upscale it without asking.
- Hero playback (V26, V27): the video's time belongs to the video. Never set `currentTime` from the scroll, never
  listen for wheel or touch to hold the page, never preventDefault a gesture, never scrollTo or lock the content.
  Scroll moves only the frame. V27 replaces the V26 "no added scroll distance" rule: the brief asks for the Wellness
  expansion stages, so the hero is a sticky stage in a rail 172 svh tall (155 svh on phones).
- Hero logo (V27): the original lockup only (Instrument Serif "Introducing", Bebas Neue THE and COCOON, Geist
  signature with the serif "by"), same relationships, scaled as one unit by `--F`. Never redraw it in another font.

## Build and publish a preview

```bash
cd landing
npx tsc -b
PREVIEW=1 npx vite build --outDir dist-preview   # the preview build posts the enquiry form to https://preview.invalid
```

Then copy `dist-preview/index.html` to the repo root as `preview.html` and `dist-preview/opening/*` into `opening/`,
and commit only those files (plus any new asset folders) to `main`. Keep `preview-v21.html`, `preview-v22.html`, `preview-v24.html`, `preview-v25.html`, `preview-v26.html` and `preview-v27.html`.
Each push to `main` also runs the "Publish Cocoon" workflow, which rebuilds Cloudflare from `main`'s `landing/`:
a preview-only push republishes the same production page, so never push unreleased source to `main`.

## Going live (only on the client's go)

1. On `atelier` (V27 plus the preview-only board): `cd landing && npm test && npx tsc -b`, run the QA.md checks, commit, push.
2. Merge `atelier` into `main` (a worktree of `origin/main` keeps your branch untouched).
3. `npm run build`, copy `dist/index.html` to `index.html` and `dist/opening/*` to `opening/`, serve the repo root,
   run `CHROME=/usr/bin/google-chrome node prerender.mjs http://localhost:8765/index.html` (it rewrites
   `landing/seo-text.html`), then build and copy again.
4. Commit and push `main`. The "Publish Cocoon" workflow runs `npm ci`, `npm test`, `npm run build`, packs the site
   with `landing/stage-pages.py --dist`, deploys to Cloudflare Pages (project `k-club-cocoon`), then checks that
   `https://k-club-cocoon.pages.dev/revision.txt` holds the commit and that `/api/investment-details` answers the
   CORS preflight. GitHub Pages serves the committed `index.html`.
5. Open https://k-club-cocoon.pages.dev/ in a real browser: bundle name, sections, master plan. Never send a test
   enquiry to production; the form handler is `landing/lead-worker.mjs` (deployed as `_worker.js`).

## Data

`landing/src/property.ts` is the single source for villa sizes, unit counts, launch and delivery prices, photos and rooms.
Live prices and availability come from K-Club (`landing/src/components/Prices.tsx`). The FAQ (`landing/src/faq.ts`)
reads its figures from `property.ts`. See DESIGN_SYSTEM.md, "Verified figures".

## Before you hand anything over

Run the checks in QA.md, update CHANGELOG.md and QA.md, and say plainly what was researched and what was built.
