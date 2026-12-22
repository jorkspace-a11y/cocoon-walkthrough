# CHANGELOG.md

Newest first. Each entry: date and version, section, what it was before, why it changed, reference, tools, files,
performance, QA evidence, limits. "Researched" means looked at and not built.

## Release and repository cleanup, 22 Dec 2026

### Production release
- V23c went live on https://k-club-cocoon.pages.dev/ and the GitHub Pages copy with `main` commit `f1f982a`
  (merge of `v23` at `5be1588`). Home bundle `opening/app-ES1Lw-9X.js`, preview bundle `opening/app-CnyV8MPn.js`.
- "Publish Cocoon" run 51023751032: tests, build, Cloudflare deploy, revision check and enquiry handler preflight all passed.
- Hero unchanged from V23b while Han's new footage is awaited.
- Rollback: push `main` back to `94453aa` (V21 home page and the V23b preview), or rebuild `modules-v7`.

### Repository cleanup
- `opening/`: 78 old build files no page used (18.6 MB) removed: 46 scripts, 16 stylesheets and 16 source maps
  from earlier builds. 35 files remain, the ones used by `index.html`, `preview.html`, `preview-v21.html`,
  `preview-v22.html`, `404.html`, `elegant.html`, `model/` and `feel/`. Each of those pages was loaded before and
  after: no missing file, no script error. The files stay in Git history.
- Branches: six old work branches are fully contained in `main` and can go once the client agrees:
  `a11y-psi` faefd5e, `codex/house-preview` 6a100bf, `geo-v6` cc3904a, `interactive-v4` 96eb13e,
  `perf-agents` 50e571a, `preview-redesign` aff2216. Not deleted yet. Kept in any case: `main` (production),
  `modules-v7` (V21 rollback), `v22` (rejected V22, reference), `v23` (current source).
- Docs: the five project docs now sit at the root of `main` as well as `v23`; AGENTS.md has a repository layout table.
- Not touched: assets, photos, films, aerial frames, `model/`, `feel/`, the older walkthrough files at the root
  (still linked from the site).

## V23c, 22 Dec 2026: resort master plan restored, then released to production

Client instruction (22 Dec, 17:14 Makassar time): the V23b master plan was wrong. Restore the original interactive
master plan exactly, with the floating photo preview over the aerial, then release V23b to production.

### Resort master plan
- Before (V23b): the preview sat in the side column under the index, with a clip-path photo wipe, a number and a Planned tag on the card.
- Why: rejected by the client. The floating preview over the aerial is part of the approved design.
- Now: the `MasterPlan` code and CSS of production (`b6c5487`) are back unchanged: floating dark card beside the
  pin, same side and height rules, same spring and photo cross-fade, hidden when the pointer leaves. The V23b side
  column CSS, the `.mp-shots` wipe and the photo preloading are deleted. The only differences from production are
  the cursor badge "Point", which stays removed (V23 brief), and the fix below.
- Fix, touch tablets: between 821 and 1100 px on a touch screen, production squeezed the place card into a
  zero-width column (measured 24 px wide, 276 to 452 px tall). Those screens now get the phone layout: card under
  the map at full width with Prev and Next. Mouse users at those widths still get the floating card.
  Files: `redesign/redesign.css` (two `:has(.mp-card-static)` rules).
- Boundaries: the floating card stays inside the map for all eight places at 900, 1024, 1101, 1280, 1366, 1440,
  1920, 2560 and 3840 px wide, also while switching fast (29 switches in under 4 s, 0 px outside). No change was needed.
- Files: `redesign/Sections.tsx`, `redesign/redesign.css`.
- Evidence: matching screenshots and recordings, production against corrected, in QA.md.
- 21st.dev: the Slideshow reference (id 25998) that V23b used for the wipe is no longer in the code.

## V23, 22 Dec 2026: back to the original creative direction

Brief: the client rejected the V22 visual direction. The live site is the visual baseline again; V22 keeps only its
technical gains. V22 stays at `preview-v22.html` and on branch `v22`.

### Whole page
- Before (V22): new sections in `components/v22/` (black text column story, map with floating labels and zoom buttons, villa switch with thumbnails, room gallery).
- Now: the live site's sections from `modules-v7` (`b6c5487`) are back, section for section.
- Kept from V22: the film engine of the hero, panorama decoding off the main thread, the form checks, the shared villa choice, `memo` on static sections, `useDeferredValue` in the simulator.
- Files: `App.tsx`, `CinemaHero.tsx`, `cinema.ts`, `sphere.ts`, `Simulator.tsx`, `Reserve.tsx`.

### Cursor badges removed
- Before: a word followed the mouse (OPEN, DRAG, Point, Look, Open 3D, Start) via `CursorLabel` (https://21st.dev/@anasaran05/components/label-cursor).
- Why: the brief asks for no OPEN, DRAG or ZOOM badges.
- Now: native cursor only. `CursorLabel`, its CSS and every `data-cursor` attribute are deleted.
- Files: `App.tsx`, `redesign/interactive.tsx`, `redesign/Sections.tsx`, `Units.tsx`, `Views.tsx`, `redesign/redesign.css`.

### Hero
- Before (live): the older scroll film from `aerial/hd` with "COCOON at K-Club Ubud".
- Now: the V22 engine (whole frames decoded with `createImageBitmap`, phone slices 864×1440) with the title "Introducing / THE COCOON / by KClub Ubud" the client set on 22 Dec.
- Measured in V22 on the same engine: desktop frame time p95 83.3 ms to 16.7 ms, long tasks during the film 129 to 0.
- Limit: Safari and Firefox not tested from here.

### The K-Club story
- Before: the photo box animated its width from 88% to 100%, so the text set into it rewrapped while scrolling.
- Problem shown: layout shift 0.118 during scroll at 360 px (`.mag-bottom` height 192 to 168 px), over the 0.1 limit.
- Now: the box keeps its width and the photo opens with a clip-path; the text stays still. Same look.
- Reference: https://21st.dev/@unlumen/components/scroll-reveal-image (unchanged idea).
- Files: `redesign/ui.tsx`. QA: layout shift on scroll 0.000 at 360, 390, 430 and five wider sizes.

### Resort master plan (V23b, rejected by the client on 22 Dec and reverted in V23c)
- Before: on a mouse, a card floated beside the hovered pin and covered other pins (pin 1 covered 3 pins, pin 4 covered 2; measured). Between 821 and 1100 px on a touch screen the card sat in a zero-width column.
- Then: the preview of the chosen place sits in the side column under the index on desktop, and under the map with Prev and Next below 1100 px. The aerial stays clear. Pins, index and preview stay in sync; the preview shows the place number and a Planned tag; pins say "planned" to screen readers.
- The preview photo wipes down over the last one (clip-path), the last one stays under it until covered, so no blank frame. All eight photos load once the map is first used.
- Reference: https://21st.dev/@youcefbnm/components/slideshow (clip-path wipe; its staggered hover text was not used).
- The pulse on the chosen pin now also stops with the site's Reduce motion button.
- Files: `redesign/Sections.tsx`, `redesign/redesign.css`.

### The wellness next door
- Now: the figures read "Planned Cocoon villas" and "Planned wellness floors", so planned and existing are told apart. Nothing else changed.

### Compare the villas
- Before: one exterior pair only; DRAG label on the photo.
- Now: a room row on the line of the villa switch (Outside, Living, Bedroom, Bathroom). Each room shows both villas in the same split. A tap marks the room at once; the photos change only once both are decoded.
- Rooms left out on purpose: Terrace and Night, because there is no matching photo of the other villa; Study and Pool exist for Kokoon only.
- Floor plans already print their measured areas, so nothing was added under them.
- Sizes: Kokoon 158.4 m², Elegant Cocoon 161 m², from the floor plans (V21 said 158 and 165). On phones the three figures stay on one line.
- Files: `Units.tsx`, `property.ts` (`rooms`, `areas`), `redesign/interactive.tsx` (`aside` slot), `redesign/redesign.css`.
- Limit: Kokoon room stills are 1440 px wide; no larger approved file exists.

### Virtual tour
- Before: switching villa replaced the tour frame at once, so the frame went blank while the next tour loaded. The tabs ignored the villa chosen elsewhere.
- Now: the tour on screen stays until the next one has loaded. The tabs open the villa picked in the compare, simulator or form, and picking a tab sets it for the rest of the page.
- Files: `Views.tsx`, `redesign/Sections.tsx`, `App.tsx`.

### Ownership and investment
- The ownership terms and the simulator are unchanged from V21 plus the V22 sync. "Can owners stay in their villa?" was removed from Questions because Ownership 01 answers it (also from `landing/seo-text.html`).
- The simulator lists what its figures leave out (notary and legal fees, purchase taxes, furniture, K-Club's fee and share of rental income, maintenance).
- Down payment thumb is 24 px (was 22) so it meets the 24 px target size.

### Enquiry form
- V22 checks (messages under each field, "x of 5 filled", confirmation with the WhatsApp number) restyled to the original serif inputs.

### Data
- `property.ts` is the single source for sizes; the menu, compare, FAQ, `seo-text.html` and `llms.txt` read or repeat it.
- Open question to the client: Elegant Cocoon 161 m² (floor plan) or 165 m² (K-Club sales page).
