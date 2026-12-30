# QA_REPORT.md

## V30 preview, 30 Dec 2026 (preview.html?v=35)

Investment scheme only. Robots in /tmp/v29/robot (invtest.mjs, link.mjs, inv.mjs), copies in the project files
(cocoon-revision/v30-investissement/mesures). Chromium only; no real phone.

| Check | Result |
|---|---|
| Figures against a separate calculation (invtest.mjs): both villas, 4 slider settings, 1440, 1024, 430, 390, 360 | all equal: price, balance, time to pay, income after, every row of the table |
| Elegant Cocoon, 250,000 down, 15%, price of 30 Dec 393,883 | balance 143,883, paid in 3 years 1 month, then 4,924 a month; paid to you 1,000, 2,000, 6,000, 12,000, 24,000, 36,000, 37,000 (balance paid), 150,241 at 5 years |
| Kokoon, same settings, price 368,906 | balance 118,906, paid in 2 years 9 months, then 4,611 a month; 33,000 when the balance is paid, 157,506 at 5 years |
| Each mark of the table against the cursor of the curve (link.mjs, 1440 click, 390 tap, keyboard) | same two figures in the cursor box for all 8 marks; Tab and Enter choose a mark |
| Cut text in the plan line and the table, 5 widths | none |
| QA suite, 1440, 1280, 1024, 430, 390, 360 | overflow 0, requests sent by the form 0, refused images none, page errors none, axe 0 violations |
| Reduce motion | doors open, film paused, Play button; the figure test runs with Reduce motion on, the link test with it off |
| `npm test` (prices, investment estimates, enquiry worker mocked), tsc, eslint | pass |

Not tested: Safari and real phones. The 5 year column is a projection at the chosen return.

## V29 phone fixes 2, 29 Dec 2026 (preview.html?v=33)

Robots in /tmp/v29/robot (video2.mjs, bands.mjs, dbg.mjs), Chromium with a phone profile, 4G and CPU 4x for the film.
WebKit's film-as-picture support is mocked (the probe answered with a picture); no real iPhone or Safari.

| Film situation, 390 (360 and 430 alike) | v32 | v33 |
|---|---|---|
| Autoplay allowed | plays | plays |
| Autoplay refused (video and play()), Chrome | Play, starts on first tap | same |
| Autoplay refused, WebKit | Play, starts on first tap | film shown as a picture, no tap needed |
| Film never loads, Chrome | stays on poster | Play shown after 3.5 s |
| Film never loads, WebKit | stays on poster | film shown as a picture after 3.5 s |

| Black band beside the film, px each side, scroll 0 / 25 / 43 / 60 / 80% of the hero | v31 and v32 | v33 |
|---|---|---|
| 1190 x 650 | 19 / 109 / 173 / 234 / 305 | 0 at every step |
| 1024 x 768 | 0 / 35 / 90 / 142 / 204 | 0 |
| 1180 x 820 | 0 / 58 / 122 / 182 / 253 | 0 |
| 1440 x 900 | 0 / 100 / 177 / 251 / 337 | 0 |
| 1920 x 1080 | 23 / 167 / 270 / 368 / 483 | 0 |
| 2560 x 1300 | 70 / 262 / 400 / 530 / 684 | 0 |

Six sizes (1440 to 360): no overflow, no POST, no refused image, no page error, axe WCAG 2 A/AA 0 violations.
Reduce motion: doors open, film paused, preload none, Play shown, no picture fallback.

## V29 phone fixes, 29 Dec 2026 (preview.html?v=32)

Robots in /tmp/v29/robot (scroll.mjs, video.mjs, names.mjs, trace.mjs), Chromium 131 with a phone profile. No real
iPhone or Safari test.

| Check | Before (v31) | After (v32) |
|---|---|---|
| Film, autoplay allowed, 360 / 390 / 430 | plays | plays |
| Film, autoplay refused, then one tap | stays on the poster | plays after the tap |
| Doors open | 3.3 to 4.0 s (4G, CPU 4x) | 3.3 to 3.9 s |
| 390, frames over 25 ms, down / up | 169 / 145 | 26 / 9 |
| 390, 95th percentile frame, down / up | 33.4 / 33.3 ms | 16.8 / 16.8 ms |
| 360, frames over 25 ms, down / up | not run | 27 / 20 |
| 430, frames over 25 ms, down / up | not run | 25 / 12 |
| Page moving against the thumb, leaps | 0 | 0 |
| Story height spread between places, 360 x 740 / 375 x 553 / 390 x 664 / 430 x 740 | 44 / 44 / 20 / 20 px | 0 / 0 / 0 / 0 px |
| Names or lines cut in the strip | none | none |
| Layout shift, no bar simulation | not run | 0 |

Six sizes (1440 to 360): no overflow, no POST, no refused image, no page error, axe WCAG 2 A/AA 0 violations.
Reduce motion: doors open, film paused, preload none, Play shown.

## V29 preview, 29 Dec 2026

Three rounds on the preview build (Chrome, Playwright), all passing in the last round:
- 1440x900, 1280x720, 1024x768, 430x932, 390x844, 360x740: no horizontal overflow, no page errors, axe (WCAG 2 A and
  AA) no violation, every place and every villa slide opened once.
- No POST request (enquiry form mocked in the preview), no refused image or film requested (sunset renders,
  assets/project/kokoon|elegant, films/hero/desktop.mp4, elegant-cocoon.mp4, kanva-night).
- Curtain: shut, then 0 to 100%, then open, on a fast link (about 2.3 s from first paint), 6 Mbps (about 5 s) and
  1.6 Mbps (opens on the 6 s cap); film playing after opening on phone and computer.
- Reduce motion: hero open at once, film paused with Play, preload none.
- Films in the story, the plan popup and the villa pages: the chosen one plays, the others stay paused.
- `npm test` passes, `tsc -b` and ESLint on src/v28 clean, production build passes without the preview endpoint.
- Not tested: real phones, Safari, iOS.

## V28 preview, 29 Dec 2026

Branch `v28`, served at `preview.html?v=30`. Playwright with Chrome, touch emulation on phones, axe 4.

| Check | Result |
| --- | --- |
| Widths 360, 390, 430, 1280×720, 1440×900 | No horizontal overflow; captures in project files, `cocoon-revision/v28/` |
| Round 1 fixes | Footer took the villa buttons' class (renamed); floating buttons covered figures (now only beside the questions, hidden at the footer); phone price row stacked; phone plan popup moved out of the map box (pins were placed on the grown box) |
| Round 2 fixes | Short desktop screens (720 and 800 px high): list of places overlapped the photo strip (smaller rows, strip lower); menu panel stayed open on scroll (closes now); window close-up: point 1 was outside the crop (moved onto the curtain) |
| Round 3 | axe: no violations (1440, 390). No control under 24 px. Every in-page link has its target. No broken image |
| Film | Plays muted after load (720p; 480p on Data Saver or 2G/3G), pauses off screen |
| Reduce motion | Doors open at once, no scroll movement, film paused with a Play button, places and popup do not advance, mesh still |
| Enquiry | Step checks (villa, timeline), field errors, confirmation. Preview build: no POST request at all; production build has no preview code |
| Tests | `npm test` (booking, prices, lead worker) pass; tsc and eslint clean on the V28 files (one older eslint error in `enquiry.ts` untouched) |
| Not tested | Safari, iOS, real phones; live K-Club prices (host blocked here, the page fell back to K-Club's published schedule) |

## Atelier 2 preview, 28 Dec 2026

Build `opening/app-eJ7MtxwB.js` (branch `atelier`), served at `preview.html?v=29&atelier`. Playwright with Chrome, CDP touch, axe.

| Check | Result |
| --- | --- |
| `preview.html?v=29` (no atelier) against `preview-v27.html` | `.after-film` markup identical at 1440 and 390 |
| `?atelier&frame`, default order | Every block starts at the same y as the plain page (1440 and 390) |
| Production build | No atelier chunk, no atelier string |
| Studio list arrows (1440) | Questions up three places; the site follows and scrolls to it |
| Bar on the site | Names the section on screen, the list marks the same row; Descendre and Cacher change the page and the list |
| Drag in the list (mouse 1440, grip by touch 390, 430, 820) | Row lands where dropped, the site scrolls to it. At 360 the list shows under three rows: holding at its edge scrolls it |
| Click a picture | The site scrolls to that section |
| Ordi / Téléphone | Frame 390 px wide inside, phone layout |
| Copy for Claude, share link, reload, reset | Same results as the first atelier; a shared link in a fresh browser gives the same page |
| Keyboard | Arrows in the list and on the bar keep focus; the site follows |
| axe (studio, 1440, 360 to 820) | No violations |
| Touch targets, horizontal overflow (360 to 820) | All 44 px or more; no overflow |
| `npm test`, `tsc -b`, eslint on the changed files | Pass |

Not tested: Safari, iOS, Firefox, real phones. The viewin360 tours do not load in the test browser.

## Atelier preview, 28 Dec 2026

Build `opening/app-BR3LwIQw.js` plus `opening/Atelier-*.js` / `.css` (branch `atelier`), served at `preview.html?v=28&atelier`.
Tools: Playwright with Chrome (desktop, tablet and phone emulation, CDP touch events), axe. Prices in the tests come
from the seeded K-Club cache; the board pictures were taken with no seed, so they show the launch and delivery prices.

| Check | Result |
| --- | --- |
| Preview without `?atelier` against the published V27 preview | `.after-film` markup identical at 1440×900 and 390×844 |
| Atelier, default order | Every block starts at the same y as without the atelier (1440 and 390) |
| Production build | No atelier chunk, no atelier string in the bundle |
| Mouse drag (1440) | Questions dragged onto card 2: page order follows; ghost and dimmed place shown |
| Grip drag by touch (360, 390, 430, 820) | Formulaire moved above Simulateur and Questions; a swipe on a picture scrolls the board instead |
| Arrows, Cacher, Note | Order moves, hidden block leaves the page, note typed letter by letter keeps focus |
| Copier pour Claude, Lien à partager | Plain text with order, moved and hidden marks, notes, link; link opened in a fresh browser gives the same page |
| Reload, Tout remettre | Layout kept after reload; reset gives the default order |
| Voir | Board closes, block at the top of the screen, outlined |
| Keyboard | Opens on Enter with focus on Fermer; Tab stays in the board (page behind `inert`); arrows keep focus; Escape closes, focus back on Atelier |
| axe (board and button, 1440 and 390) | No violations |
| Touch targets (coarse pointer) | All board buttons 44 px or more |
| Horizontal overflow (360 to 820) | None |
| `npm test`, `tsc -b`, eslint on the changed files | Pass |

Not tested: Safari, iOS, Firefox, real phones. The viewin360 tours do not load in the test browser.

## V27 preview, 23 Dec 2026

Build `opening/app-YIfKt2X1.js` (branch `v27`), served at `preview.html?v=27`. Tools: Playwright with Chrome
(desktop and phone emulation), the client's own Windows browser (Chromium pane), Lighthouse 12 (simulated
throttling, local server), axe. Evidence in `/mnt/project-files/cocoon-v27/`: `v27-desktop-board.jpg`,
`v27-phone-board.jpg`, `v27-sizes-board.jpg`, `rec/v27-scroll-desktop.mp4`, `rec/v27-scroll-phone.mp4`.

### Not tested

Safari (macOS, iOS), Firefox, a real Edge, Android on a physical phone, Samsung Internet and in-app browsers are not
available here. Chrome emulation is not a physical device.

### Logo fidelity (V26 live against V27, measured boxes)

| | V26 1440 | V27 1440 | V26 390 | V27 390 |
| --- | --- | --- | --- | --- |
| Lockup | 631 × 325 | 904 × 465 | 236 × 141 | 314 × 188 |
| Introducing width / COCOON width | 0.819 | 0.819 | 0.818 | 0.818 |
| THE width / COCOON width | 0.120 | 0.119 | 0.119 | 0.121 |
| Signature width / COCOON width | 0.200 | 0.201 | 0.432 | 0.436 |
| Introducing set in from the left | 0.182 | 0.183 | 0.182 | 0.182 |
| Fonts | Instrument Serif, Bebas Neue, Geist | same | same | same |

Centred: at 1440 the lockup's middle is at 712 px, the stage's at 712.5 px.

### Sizes (Chrome emulation, top of the page)

2560×1440, 1920×1080, 1440×900, 1366×768, 1280×720, 1024×768, 768×1024, 844×390, 667×375, 430×932, 390×844,
360×640, 320×568: no script error, the right film plays (band on wide screens, upright film on upright ones), the
whole lockup on screen, Explore more on screen, no overlap with the menu or the controls. Found and fixed: on phones
held sideways "Introducing" touched the menu (the lockup now sits below it) and the signature fell to 8 px (the
original 14 px floor is back).

### Scroll stages, 1440×900 (rail 1548 px)

| Scroll | reveal | air | words | fade | Frame (x, y, w, h) | Aerial | State |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0% | 0 | 1 | 0 | 0 | 328, 117, 770, 666 | 0.34 | film plays |
| 25% | 0 | 1 | 0 | 0 | same | 0.34 | starts to open |
| 50% | 0.43 | 0.88 | 0 | 0 | 186, 66, 1053, 767 | 0.33 | edge dissolving |
| 75% | 0.98 | 0.04 | 0.64 | 0 | 8, 3, 1410, 895 | 0.24 | words fading |
| 100% | 1 | 0 | 1 | 1 | full screen | 0.22 | Story covers the screen, film paused |

The same values going back up, at 1440 and at 390. The film resumed at the same second (5.81 s paused, then 6.30 s).

### Interaction

- Explore more: click and tap scroll smoothly to the Story in about 0.6 s, focus on "The K-Club story" heading,
  address unchanged. Tab order: menu, Explore more, Pause, then the page. Enter works. Focus ring 2 px white, 3 px
  offset. Press scale 0.975, reflection on hover (mouse only).
- No non-passive wheel or touch listener on the page; no `scrollTo` from the page; no preventDefault on a gesture.
- Playback (1440 and 390): autoplay refused, poster stays, Play starts it; film 404, poster stays and the page
  scrolls to the form; Reduce motion, no film request until Play; hidden tab pauses and resumes from the same time;
  manual pause kept after scrolling away and back; menu open and close leave the film alone; resize, no reload;
  reload and Back resume; rapid scrolling 0 seeks, time never went back (rAF p95 33 ms desktop, 17 ms phone).
- Direct entry at `#story`: no film request until the hero is scrolled back into view (fixed in V27 for phones).
- Reduce motion: no pin, framed and still, Play and Enable motion in the controls.

### Contrast behind the words (37 frames of the film, title hidden, 80th percentile of each word's box)

| Screen | Introducing (3:1) | THE (3:1) | COCOON (3:1) | Signature (4.5:1) |
| --- | --- | --- | --- | --- |
| 1440×900 | min 2.17, median 7.09, under 4/37 | 2.54, 7.84, 1/37 | 3.43, 5.60, 0/37 | 4.01, 7.10, 4/37 |
| 1920×1080 | 2.31, 5.61, 5/37 | 2.45, 6.19, 1/37 | 2.92, 5.52, 1/37 | 3.86, 7.86, 4/37 |
| 390×844 | 2.54, 8.29, 2/37 | 2.34, 7.34, 2/37 | 2.64, 5.61, 1/37 | 2.48, 5.55, 7/37 |

Before the band over the film was set (first build): Introducing under 3:1 in 11 of 37 at 1440. The text shadows are
not in these numbers, so the real contrast is a little higher. The low frames are the sky and the white curtains.

### Speed (Lighthouse, local server)

| | Performance | LCP | CLS | TBT |
| --- | --- | --- | --- | --- |
| V27 desktop (2 runs) | 96, 96 | 1.3 s, 1.4 s | 0 | 20 ms |
| V27 phone (after the fix, 3 runs) | 91, 69, 68 | 2.4 s, 7.7 s, 7.7 s | 0 | 120 to 130 ms |
| V26 live `index.html`, phone, same server | 65 | 10.0 s | | |

The phone score depends on whether the local server delivers the poster before the app script; Chrome's own timing
(4× slower CPU) puts the main paint at 50 to 200 ms. Google's PageSpeed API refused the request (daily quota without a
key), so the public test is still to run at https://pagespeed.web.dev/ once the page is live.

### Accessibility and the rest of the page

- axe on the hero: 0 violations at 1440 and 390. Lighthouse accessibility 100 (phone), 97 (desktop: the simulator
  tab contrast and a master plan pin label, both unchanged from V26).
- Sections after the hero: text, section heights, images and links the same as V26 live at 1440 and 390 (only the
  live "last verified" minute differs). The page after the hero starts at 1548 px (1440) and 1308 px (390) instead of
  900 and 844.
- Enquiry form: mocked submission only (the preview posts to `https://preview.invalid`, intercepted in the test).
- `npm test`: enquiry, film, pricing, investment estimates, mocked worker requests all pass. `tsc -b` clean, ESLint
  clean on the changed files.

### In the client's Windows browser (Chromium pane, hidden, so animations run slowly there)

Preview at 1009×768: bundle `app-YIfKt2X1.js`, the film plays (the 480 copy, the connection reported itself slow),
aerial `top-1280.avif`, frame `inset(13% 23%)`, the rectangle opens on scroll. At 375×812: `film-720.mp4` plays,
aerial `top-m-810.avif`, lockup 36 to 339 px wide, Explore more at 484 to 532 px of 812.
