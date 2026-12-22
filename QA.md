# QA.md

What to check before each delivery, and what was found. Scripts live outside the repo (in the working container);
the checks below say what each one does so they can be rebuilt.

## Checks

| Check | How | Pass mark |
| --- | --- | --- |
| Types | `cd landing && npx tsc -b` | No errors |
| Layout | Playwright at 360×780, 390×844, 430×932, 844×390 (phone landscape), 768×1024, 1024×768, 1366×768, 1440×900, 1920×1080, 2560×1440, 3840×2160: horizontal overflow, text wider than its box, overlapping text, tap targets under 24 px, layout shift on load and while scrolling, console errors | No overflow, no overlap, layout shift under 0.1 |
| Hero | Scroll to each chapter (Aerial, Villa, Terrace, Lounge, Study, Bedroom, Bathroom, Pool), Play, Skip; `?probe` reads `window.__cine` | Each chapter shows its frame, Skip lands after the film |
| Form | Fill with errors, fix, submit with the preview endpoint mocked | Messages under fields, "x of 5 filled", focus on the first problem, confirmation with the WhatsApp number |
| Compare | Tap each room; read the two photos' sources | Both photos change together, no blank frame |
| Map (locked) | For each of the eight places: hover the pin, hover the index name, click, Tab with the keyboard, tap on a phone and a touch tablet; then switch fast between places. Measure the floating card against the map box every frame. Compare screenshots with production at the same size | Pin, index and card agree; the card is the floating one over the aerial on desktop and never sits under the index; 0 px outside the map; the photo has loaded; same look as production |
| Tour | Pick a villa in the compare, look at the tour tabs | The tour opens on the same villa |
| Real browser | Open the preview on the client's Windows machine | Same as above, by eye |
| Comparison with the original | Section screenshots of the live site and the preview at 1440×900 and 390×844 | Same art direction section for section |

## Results, production release V23c (22 Dec 2026)

- `npm test` (booking, prices, lead worker with mocked requests): pass. `tsc -b`: pass.
- Production build at 360, 390, 430, 844×390, 768, 1024, 1366, 1440, 1920, 2560 and 3840: no horizontal overflow, no overlapping text, layout shift 0.000 on load and scroll, no script errors (the K-Club price feed and viewin360 are blocked in the test container only).
- Hero at 390 and 1440: eight chapters, Play, Skip.
- Master plan on the production build: same results as below (1440 mouse, 390 and 1024 touch).
- Live check in the client's Windows browser after deploy: `revision.txt` = `f1f982a74c5c2b9f48eeed2a2ed9fa74731cd82c`, bundle `app-ES1Lw-9X.js`, no robots noindex, `/api/investment-details` preflight 204, eight pins, floating card over the aerial on hover (Mekar Jungle Spa from the pin, Invisible Villa from the index, 64 px inside the map), no cursor badge; at 390 px the card sits under the map. GitHub Pages serves the same bundle.
- Enquiry: no test lead was sent to production. The production bundle posts to `/api/investment-details` (GitHub Pages copy posts to `https://k-club-cocoon.pages.dev/api/investment-details`); the preview bundle posts to `https://preview.invalid`.
- After the `opening/` cleanup, all ten pages load with no missing file and no script error.

## Results, V23c master plan (22 Dec 2026)

Production copy (`main` 19d7025) and the corrected build were run through the same scripts.

- Mouse hover on each pin, eight places, at 900, 1024, 1101, 1280, 1366, 1440, 1920, 2560 and 3840 px wide: the floating card shows the right place, pin and index agree, the photo has loaded, and the card stays inside the map (closest edge 48 px inside, at 1101 px for Mekar Jungle Spa). Production at 1440 gives the same positions to the pixel.
- Keyboard at 1440: Tab from pin 1 to pin 8 moves the card and the index the same way as the mouse.
- Index names hovered from 08 back to 01: card and pins follow.
- Fast switching at 1101, 1440 and 1920: 29 changes in under 4 s, measured every frame: 0 px outside the map; it ends on the last place hovered with its photo loaded. Production at 1440: same.
- Touch at 360, 390, 430 and 820 px (phone layout): tapping each pin changes the card under the map; Prev and Next work. Same as production.
- Touch at 1024 px (tablet): production showed the card 24 px wide; corrected build shows it at full width under the map.
- Desktop (1101 px and wider): no preview under the index; the index shows only the place names.
- Evidence (project files, folder `cocoon-v23/`): `master-plan-1440-places-1-4.jpg` and `master-plan-1440-places-5-8.jpg` (production left, corrected right, same state), `master-plan-desktop-production-vs-corrected.mp4` (hover pins, hover index, fast switching, leave, keyboard), `master-plan-phone-production-vs-corrected.mp4` (taps and Next).
- Visible difference from production: the "Point" cursor badge is gone (V23 brief). V23 keeps `scrollbar-gutter: stable` (inline style from `vite.config.ts`, added with the cinema hero in V20), so in the test browser the map section measured 1425 px wide against 1440 px in production; positions inside the map are unchanged.

## Results, V23 (22 Dec 2026)

- Types: pass.
- Layout at 360, 390, 430, 844×390, 768, 1024, 1366, 1440, 1920, 2560 and 3840: no overflow, no overlap, layout shift 0.000 on load and on scroll (was 0.118 on scroll at 360 before the story fix). Phone targets under 44 px: the menu links are 40 px high (original), the K-Club source link 27 px, the down payment thumb 24 px (all at or above the 24 px minimum).
- Hero at 390: all eight chapters reached, Play moves the film, Skip lands after it.
- Form at 390: errors shown under fields, 4 of 5 then 5 of 5 filled, focus goes to the timeline when it is missing, posted body has every field the lead worker needs, confirmation shown. Prices are sent only when the live K-Club feed answered (as in V21).
- Compare at 1440 and 390: Living, Bedroom and Bathroom swap both photos; figures stay on one line at 360 and 390.
- Map: V23b side-column preview, rejected by the client and replaced in V23c (see below).
- Tour: "Ask about Elegant Cocoon" opens the tour on Elegant Cocoon.
- Comparison with the original at 1440 and 390: same sections, same type and photos; differences are the ones listed in CHANGELOG.md.

## Known limits

- Safari and Firefox are not available here; Chrome only, plus the client's own Windows browser.
- The viewin360 tours and the live K-Club price feed are blocked from the test container, so they are checked only in the real browser.
- Kokoon room stills exist only at 1440 px wide.
- Elegant Cocoon size waits on the client: 161 m² (floor plan) or 165 m² (K-Club sales page).
