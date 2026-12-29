# QA.md

What to check before each delivery, and what was found. Scripts live outside the repo (in the working container);
the checks below say what each one does so they can be rebuilt.

## Checks

| Check | How | Pass mark |
| --- | --- | --- |
| Types | `cd landing && npx tsc -b` | No errors |
| Layout | Playwright at 360×780, 390×844, 430×932, 844×390 (phone landscape), 768×1024, 1024×768, 1366×768, 1440×900, 1920×1080, 2560×1440, 3840×2160: horizontal overflow, text wider than its box, overlapping text, tap targets under 24 px, layout shift on load and while scrolling, console errors | No overflow, no overlap, layout shift under 0.1 |
| Hero (V27) | Lockup boxes (`.cv-intro`, `.cv-the`, `.cv-name`, `.cv-sig`) against V26: same fonts, same ratios to COCOON; centred; nothing clipped, no overlap with the menu or the controls, Explore more on screen at every size including 844×390 and 320×568. Scroll to 0, 25, 50, 75, 100 and 115% of the rail and back: `--reveal`, `--air`, `--words`, `--fade` and `data-gone` the same both ways. Explore more by click, tap, Tab and Enter (lands on the Story heading, address unchanged); hover and press. No non-passive wheel or touch listener, no `scrollTo` from the page. Contrast behind each word on 37 frames of the film (title hidden, 80th percentile of the box). Film paused once the Story covers the screen, resumes without a restart. | Same ratios within 1%, stages match both ways, focus on the Story heading, no listener, Introducing and THE under 3:1 in at most 5 of 37 frames |
| Hero (V26) | At each size: which file plays, `paused`, label, H1 count, mp4 requests, clip inset; scroll to 30% of a screen and back; scroll away and back; Pause then scroll away and back; hidden tab; autoplay refused (play() rejected), file 404, Reduce motion, direct entry at `#story`, reload, Back; rapid scroll up and down (seeking events, `currentTime` never goes back, rAF timing); two loop boundaries (luma per frame); slow network (1.6 Mbit/s, 150 ms); network list (no `films/journey` or `aerial/hd` frame requests); axe on the hero; poster against the video's frame 0 on canvas | Right file, plays, frame opens by 30%, no seek and no restart from scroll, pause kept, poster stays when the film cannot play, no frame requests, no axe violation, poster within 3 per channel of frame 0 |
| Hero (V25 and older) | Scroll to each chapter (V25: Aerial, Villa, Entrance, Lounge, Stairs, Bedroom, View, Estate), Play, Skip; scroll through the whole film in 2 svh steps; `?probe` reads `window.__cine` (t = frame wanted, d = frame drawn) | Each chapter shows its frame, d equals t at every step, Skip lands after the film |
| Form | Fill with errors, fix, submit with the preview endpoint mocked | Messages under fields, "x of 5 filled", focus on the first problem, confirmation with the WhatsApp number |
| Compare | Tap each room; read the two photos' sources | Both photos change together, no blank frame |
| Map (locked) | For each of the eight places: hover the pin, hover the index name, click, Tab with the keyboard, tap on a phone and a touch tablet; then switch fast between places. Measure the floating card against the map box every frame. Compare screenshots with production at the same size | Pin, index and card agree; the card is the floating one over the aerial on desktop and never sits under the index; 0 px outside the map; the photo has loaded; same look as production |
| Tour | Pick a villa in the compare, look at the tour tabs | The tour opens on the same villa |
| Real browser | Open the preview on the client's Windows machine | Same as above, by eye |
| Comparison with the original | Section screenshots of the live site and the preview at 1440×900 and 390×844 | Same art direction section for section |
| Devices (V24) | Playwright at the 18 sizes of the V24 brief (320×568 to 3840×2160) plus landscape phones and tablets (568×320, 844×390, 915×412, 932×430, 1024×768, 1180×820, 1366×1024) and 200 % zoom (640×360, 720×450, 960×540); phones and tablets with touch emulation | No overflow, no overlap, no layout shift, no errors, every touch target 44 px or more |
| Map on phones and tablets (V24) | All eight places at 320 to 1366 px, by tap and by mouse: card inside the map (48 px allowance below on maps under 480 px), not off screen, no other pin on its text, chosen pin not under the card, description not cut, photo loaded; close, Escape, Prev, Next, tap on the bare photo and off the map; rotation keeps the place; a swipe over the map scrolls the page | All pass |
| Keyboard open (V24) | Screen height cut by 40 %, focus each field and the send button | Each one shows whole and uncovered, inputs 16 px or more |
| Gestures (V24) | Touch drag on the villa compare and the calculator slider, vertical swipe over both and over the chart | Drags move the line and the value; swipes scroll the page |
| 3D model (V24) | `/model/` with and without WebGL at 390×844, 844×390, 1440×900 | Model turns with WebGL; without it the panel says so and the floor plans stay reachable |

## Results, V28 preview (29 Dec 2026)

Three rounds at 360, 390, 430, 1280 and 1440: see QA_REPORT.md, "V28". Mocked enquiry only. Not tested on Safari or
real phones.

## Results, Atelier preview (28 Dec 2026)

See QA_REPORT.md, "Atelier preview". Before any release: without `?atelier` the preview must match the page markup of
the previous preview, and the production build must hold no atelier code (`grep -c atelier dist/opening/app-*.js` = 0).

## Results, production release V26 (23 Dec 2026)

- On `main` after the merge: `npm test` pass, `tsc -b` pass, production build, prerender (`seo-text.html` unchanged,
  900 words). Every root page served from the worktree at 390×844 (touch) and 1440×900: no script error, no missing
  file after removing 24 unused bundles from `opening/`; `index.html` and `preview.html` play the film, the other
  previews keep their own heroes.
- "Publish Cocoon" run 51282447123 for `550b91f`: test, build, pack, deploy and revision check all passed.
  Cloudflare deployment `89217666` (https://89217666.k-club-cocoon.pages.dev). Rollback target: deployment `98cd225e`
  (V23c, `main` `ea36fa3`), or revert `main` to `ea36fa3` and push.
- Live check in the client's Windows browser (R): `revision.txt` = `550b91f14596d81934d6a09a87700e34f6493f58`, bundle
  `app-uBmgPbfE.js` (the Cloudflare build; same 614,207 bytes as the GitHub Pages bundle `app-CkJDiTTV.js`, only the
  chunk names differ), no robots noindex, one H1, layout shift 0. First visit at 1024×768: `band-720` plays, frame set
  in 25.2 px, Pause label. Return visit: plays from the start within 3 s. Scrolled to the master plan: film paused,
  back at the top it resumed from the same second (29.3 s, no restart); Mekar Jungle Spa pin opens the floating card
  over the aerial. Phone preset 375×812: `film-720` plays, poster `poster-720.avif`, no horizontal scroll. No
  `films/journey` or `aerial/hd` request on any of these loads.
- GitHub Pages copy (https://jorkspace-a11y.github.io/cocoon-walkthrough/): bundle `app-CkJDiTTV.js`, film plays, the
  form posts to the Cloudflare endpoint. No test enquiry was sent to production.

## Results, V26 preview (23 Dec 2026)

E = Chrome device emulation in the test container (touch and coarse pointer for phones and tablets), M = Chrome at that
window size with a mouse, R = the client's own Windows browser (Chromium pane of the Claude app, real GPU). Not tested:
Safari (macOS, iOS), Firefox, Edge, Samsung Internet, in-app browsers, any physical phone or tablet.

| Size | How | File played | Plays, label, one H1 | Inset at top | Layout |
| --- | --- | --- | --- | --- | --- |
| 320×568, 375×667, 390×844, 430×932 | E | `film-720` | pass | 4.8 to 6.5 px | pass |
| 768×1024, 820×1180 | E | `film-720` | pass | 11.5 to 12.3 px | pass |
| 1024×768, 1280×800, 1440×900, 1920×1080, 2560×1440, 3840×2160 | M | `band-720` | pass | 25.6 to 96 px | pass |
| 1024×768 | R | `band-720` | pass | 25.2 px | pass |
| 375×812 | R (pane emulation) | `film-720` | pass, frame open at 40% of a screen, time carried on | 5.6 px | pass |

- One mp4 request per page at every size. No `films/journey` and no `aerial/hd` film frames requested; the closing
  section's background (`aerial/hd/frame-0312.webp`) is the only aerial file, as before.
- Scenarios at 1440×900 and 390×844, all pass: autoplay refused (poster stays, Play, page scrolls to the form, Play
  then plays); film 404 (same); Reduce motion (no request, frame open, words at once, Play works); direct entry at
  `#story` (0 film requests while away, plays on the way back); hidden tab (paused, resumes at the same time); manual
  pause kept through scrolling away and back; Villas menu open and close and window resize (no restart, no reload);
  reload and Back (page works; scroll position not restored, as in V25 and production).
- Rapid scroll up and down for 6 s: 0 seeks, 0 reloads, the video time never went back; frame timing p95 16.8 ms,
  0 frames over 50 ms.
- Loop: two boundaries on each film, brightness steady, no black frame. The browser's own loop fires a seek at the
  boundary; largest frame gap 117 ms on the phone film (p99 67 ms).
- Slow network (1.6 Mbit/s, 150 ms): phone, poster painted at 1.94 s (largest paint), film shown at 10.6 s; desktop,
  1.25 s and 5.2 s; Data Saver phone, `film-480` shown at 7.2 s. The poster was the largest paint in every run.
- Speed (Lighthouse, local server, simulated): phone 96, 98 and 95, LCP 1.8 to 1.9 s, TBT 150 to 190 ms, CLS 0;
  desktop 100 and 100, LCP 0.8 and 0.4 s. INP was not measured directly (no field data); TBT stands in for it.
- Accessibility: axe on the hero, 0 violations at 1440 and 390. Tab order: menu, Pause, then the page; Space pauses.
  The video is `aria-hidden`, the poster has its alt text, one H1.
- Poster against frame 0: container Chrome (software) 2.4 to 2.75 per channel, the video slightly brighter and bluer;
  client's browser (real GPU) 2.24 per channel (video +1.4 red, +0.8 green, +1.8 blue). Below what the eye sees at the
  hand-over.
- Contrast of the title words over the playing film (the shade applied, 80th percentile of the frame behind each word,
  every 0.5 s through the loop, shadows not counted). Wide screens (1280, 1440, 1920): "Introducing" under 3:1 in 24 of
  74 samples (lowest 1.6:1), "THE COCOON" 13 of 74 (lowest 2.2:1), "by KClub Ubud" under 4.5:1 in 13 to 19 of 74
  (lowest 3.0:1). Phones (390, 430): 0 to 5 of 74 (lowest 2.4:1 for "Introducing"). The low samples are the bright
  lounge and bedroom shots; the median is 3.8:1 or more for every word. Same film and shade as V25.
- Sections after the hero: text, heights, images and links the same as V25 at 1440 and 390. Mocked enquiry
  (`preview.invalid` intercepted) at 390 and 1440: pass.
- `npm test`: pass. `tsc -b`: pass. `npm run lint`: V26 files clean, 13 older findings listed in CHANGELOG.md.

## Results, V25 preview (23 Dec 2026)

Only the hero changed from V24; the V24 results below still hold for the rest of the page (smoke test: no script
error, no missing file, master plan card present).

| Size | How | Hero (title, controls, Skip, back) | Chapters seen | Film scrub (drawn = wanted) |
| --- | --- | --- | --- | --- |
| 320×568, 360×780, 430×932 | E | pass | not run | not run |
| 390×844 | E, R | pass | all eight | 308 of 308 steps |
| 844×390, 768×1024, 1024×768 | E (1024×768 also R, mouse) | pass | all eight | not run |
| 1280×720, 2560×1440, 3840×2160 | M | pass | not run | not run |
| 1440×900 | M | pass | all eight | 310 of 310 steps |
| 1920×1080 | M | pass | all eight | not run |

- Still and first frame line up: best match at 0 px on phones, 1 px vertical at 1440 (the still is 1 px narrower than
  the screen for the speed test); it hands over when the camera starts to move.
- Frames start 1.4 s after load with no scroll, or as soon as the visitor scrolls (drawing frame 31 within 2 s).
- Speed (Lighthouse, local server): phone 97 to 98 in five runs, LCP 2.0 s each, TBT 110 to 170 ms, CLS 0; desktop
  100, LCP 0.5 s. V24 preview in the same setup: phone 95, LCP 2.4 s.

## Results, V24 preview (23 Dec 2026)

How each result was obtained: E = Chrome device emulation in the test container (touch events and coarse pointer for
phones and tablets), M = Chrome at that window size with a mouse, R = the client's own Windows browser (Chromium
pane of the Claude app). Nothing was tested on a physical phone or tablet, on Safari, Firefox, Samsung Internet or an
in-app browser (Instagram, Facebook, WhatsApp); those are listed as not tested, not as passed.

| Size | Device class | How | Layout | Master plan (8 places) | Hero | Touch targets |
| --- | --- | --- | --- | --- | --- | --- |
| 320×568 | small phone (iPhone SE 1st gen size) | E, M | pass | pass (card hangs 34 px below the map for The wellness) | pass | pass |
| 360×780 | Android phone | E, M, R | pass | pass | pass | pass |
| 375×812 | iPhone mini / X size | E | pass | pass | not run | pass |
| 390×844 | iPhone standard | E, M | pass | pass | pass | pass |
| 393×852 | iPhone Pro | E | pass | pass | not run | pass |
| 412×915 | Samsung / Pixel | E | pass | pass | not run | pass |
| 430×932 | iPhone Pro Max | E, M | pass | pass | pass | pass |
| 568×320, 844×390, 915×412, 932×430 | phones in landscape | E | pass (568×320: story labels close to the title, as in production) | pass | pass (568, 844) | pass |
| 768×1024, 820×1180, 1024×1366 | iPad, iPad Air, iPad Pro portrait | E, M | pass | pass | pass (768, 1024) | pass |
| 1024×768, 1180×820, 1366×1024 | tablets in landscape | E | pass | pass | pass (1024) | pass |
| 1280×720, 1366×768, 1440×900, 1536×864 | laptops | M | pass | pass, same as production | pass (1280, 1440) | mouse sizes unchanged |
| 1920×1080, 2560×1440, 3440×1440, 3840×2160 | monitors, ultrawide, 4K | M | pass | pass at 1920, same as production | pass (1920, 3440) | mouse sizes unchanged |
| 640×360, 720×450, 960×540 | 200 % zoom | M | pass | pass | not run | not run |

- Layout: no horizontal scroll, no text wider than its box, layout shift 0.000 on load and while scrolling, no script
  error, at every size above. The one overlap flagged (568×320, 640×360, 683×384, 720×450: "Mekar Jungle Spa" label
  and the story title) is line boxes touching with a gap between the letters, the same in production.
- Form at 320, 390, 768 and 1440: messages, focus on the first problem, "x of 5 filled", mocked send, confirmation.
  Keyboard open: every field and the send button whole and uncovered. Inputs 20 px.
- Gestures at 320, 390 and 768: villa compare drag and calculator slider work; vertical swipes over them, the chart
  and the map scroll the page.
- 3D model: loads and turns with WebGL at three sizes; without WebGL the panel shows its message and floor plans.
- Speed (Lighthouse, simulated slow 4G and 4x CPU for the phone run, local server): phone 96 to 97, LCP 2.4 s
  (production 2.6 s), TBT 110 to 130 ms; desktop 100, LCP 0.7 s; CLS 0 on both. One phone run read LCP 7.0 s and
  did not repeat in two more runs.
- Response with the CPU 4 times slower: slowest tap 128 ms (390, touch) and 136 ms (1440, mouse), both on the
  calculator slider, same as production.
- Real browser (client's Windows machine, 23 Dec): preview at 360 px, The wellness opens a fitted card over the aerial.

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

- Safari (macOS and iOS), Firefox, Edge, Samsung Internet and the Instagram, Facebook and WhatsApp in-app browsers are not available here and were not tested; Chrome only, plus the client's own Windows browser. No physical phone or tablet was used.
- The iOS Safari address bar and the real phone keyboard cannot be reproduced in Chrome emulation: the hero uses `svh` units and the form was checked with a shortened screen instead.
- The viewin360 tours and the live K-Club price feed are blocked from the test container, so they are checked only in the real browser.
- Kokoon room stills exist only at 1440 px wide.
- Elegant Cocoon size waits on the client: 161 m² (floor plan) or 165 m² (K-Club sales page).
