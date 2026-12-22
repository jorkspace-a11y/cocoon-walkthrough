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
| Map | Hover or tap each pin | Pin, index and preview agree; the preview never covers the photo |
| Tour | Pick a villa in the compare, look at the tour tabs | The tour opens on the same villa |
| Real browser | Open the preview on the client's Windows machine | Same as above, by eye |
| Comparison with the original | Section screenshots of the live site and the preview at 1440×900 and 390×844 | Same art direction section for section |

## Results, V23 (22 Dec 2026)

- Types: pass.
- Layout at 360, 390, 430, 844×390, 768, 1024, 1366, 1440, 1920, 2560 and 3840: no overflow, no overlap, layout shift 0.000 on load and on scroll (was 0.118 on scroll at 360 before the story fix). Phone targets under 44 px: the menu links are 40 px high (original), the K-Club source link 27 px, the down payment thumb 24 px (all at or above the 24 px minimum).
- Hero at 390: all eight chapters reached, Play moves the film, Skip lands after it.
- Form at 390: errors shown under fields, 4 of 5 then 5 of 5 filled, focus goes to the timeline when it is missing, posted body has every field the lead worker needs, confirmation shown. Prices are sent only when the live K-Club feed answered (as in V21).
- Compare at 1440 and 390: Living, Bedroom and Bathroom swap both photos; figures stay on one line at 360 and 390.
- Map at 1440, 1366, 1024 (touch and mouse) and 390: the preview sits beside the index or under the map; the photo is clear.
- Tour: "Ask about Elegant Cocoon" opens the tour on Elegant Cocoon.
- Comparison with the original at 1440 and 390: same sections, same type and photos; differences are the ones listed in CHANGELOG.md.

## Known limits

- Safari and Firefox are not available here; Chrome only, plus the client's own Windows browser.
- The viewin360 tours and the live K-Club price feed are blocked from the test container, so they are checked only in the real browser.
- Kokoon room stills exist only at 1440 px wide.
- Elegant Cocoon size waits on the client: 161 m² (floor plan) or 165 m² (K-Club sales page).
