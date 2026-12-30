# CHANGELOG.md

Newest first. Each entry: date and version, section, what it was before, why it changed, reference, tools, files,
performance, QA evidence, limits. "Researched" means looked at and not built.

## V30, 30 Dec 2026: the investment scheme reads as a plan (preview only)

The client, 30 Dec 2026, 2:55 PM Makassar time, on the Cocoon page: keep the page, change only the investment
section so the plan is plain: a base investment of 250,000, an income of 1,000 a month, the number of years to finish
paying, and what it has earned after 1 month, 2 months, a year, with the curve. Branch `v28`; preview at
`preview.html?v=35`. Production is unchanged (V26).

- Before: title, villa tabs, then the curve beside the sliders, and three figures under the curve (balance paid in,
  paid to you until then, paid to you after that). The down payment and the 1,000 a month sat in the slider column
  only, so the plan had to be pieced together.
- Plan line under the title (Scheme28, `.v-plan`): Down payment, Paid to you from opening (1,000 a month), Rental
  income pays the balance in (years and months), Paid to you after that (a month). Four columns on computers, four
  rows with the label left and the figure right on phones. It follows the villa tab and both sliders.
- Table under the curve (`.v-earn`), in place of the three figures: Paid to you and Left to pay after 1, 2 and 6
  months and 1, 2, 3 and 5 years, plus the month the balance is paid, in clay like its dot on the curve. One column
  per mark on wide screens, one row per mark at 1200 px and under. Choosing a mark moves the cursor of the curve
  (click, tap, hover, Tab and Enter), and the cursor box now names the moment the way the table does ("3 years
  1 month", not "Month 37").
- Curve: 380 px tall on wide screens (was 320) so the first months are readable; the label by the clay dot is
  "Balance paid".
- Same arithmetic as before (`plan()` in Scheme28: net income = price x return, 1,000 a month to the owner, the rest
  to the balance at 0%), same sources (financing brochure of 17 Dec 2026, K-Club price of the day). The marks are in
  `scheme.marks` (data.ts) and are the same as on the /invest/ page of this repository, which uses the same formula.
- Deviation from the original site: none added; this section already replaced the original's Financial Model in V28.
- Reference: the client's own words; no 21st.dev component added.
- Files: landing/src/v28/Scheme28.tsx, data.ts, v28.css.
- QA: see QA_REPORT.md, "V30 preview".
- Limits: /invest/ shows the early-bird prices (349,000 and 369,000), this section shows the K-Club price of the day,
  so the time to pay the balance differs between the two pages (30 and 33 months there, 33 and 37 here on 30 Dec).
  Projections, not guarantees, as written under the controls.

## V29 phone fixes 3, 30 Dec 2026: readout removed (preview only)

The client, 30 Dec 2026, 2:35 PM Makassar time: "tout marche bien", remove the black box. The `?debug` readout is gone
from the code (Hero28, v28.css). Preview at `preview.html?v=34`. Production is unchanged (V26). Film robot, black band
check and QA suite rerun: same results as v33, no readout even with `?debug`.

## V29 phone fixes 2, 29 Dec 2026: film as a picture on iPhones, no black bands on computers (preview only)

The client, 29 Dec 2026, 8:34 PM Makassar time: still no film on his phone, and black bands on the computer once the
doors part. Branch `v28`; preview at `preview.html?v=33`. Production is unchanged (V26).

- Hero film, WebKit fallback (Hero28): Safari and every iPhone browser play an mp4 given to `<img>` like an animated
  picture, even where they refuse to start a `<video>` by itself (Low Power Mode, Auto-Play Video Previews off, some
  in-app browsers; WebKit bugs 185029 fixed, 245232 open), and a picture needs no partial (range) downloads. Support is
  probed once with films/loop/probe.mp4 (1.5 KB). When play() is refused, or when the doors are open and the film is
  still at its first frame 3.5 s later, WebKit shows the film as a picture (same file); other browsers keep Play and
  the first-tap start. Pause shows the poster, Play the film again. Reduce motion: never.
- The video element also carries the autoplay attribute (not with Reduce motion or after Pause), and a `playing`
  event clears the refusal, so the button always says what the film is doing.
- `?debug` in the address prints what the film element is doing over the hero (browser, readyState, network, error,
  time, muted, play() answer, picture support), for a screenshot from a real phone. Nothing is sent anywhere.
- Computers: the doors never part past the edges of the upright film any more (--fh = hero height x 9/32, the film's
  half width; --o0 = min(17vw, --fh), --o capped at --fh while scrolling). Before, the hero background showed as dark
  bands beside the film: 19 px each side on arrival at 1190 x 650, up to 305 px while scrolling (684 px at 2560). Now
  0 at six sizes. Deviation from the V28 mock-up H, where the doors kept parting with the scroll: the client asked
  for no bands. Phones unchanged (doors open off screen, film covers).
- Limits: no iPhone, Safari or WebKit here; the picture path is checked only for its logic (probe mocked in Chromium).

## V29 phone fixes, 29 Dec 2026: hero film on phones, smoother thumb scrolling (preview only)

The client, 29 Dec 2026, 7:41 PM Makassar time: on his phone the curtain showed the percentage but no film after it
opened, and scrolling back up jerked. Branch `v28`; preview at `preview.html?v=32`. Production is unchanged (V26).

- Hero film (Hero28): the file was fine for iPhones (H.264 High, 720 x 1280, 24 fps, no sound, moov first). When a
  phone refuses to start a film by itself (iPhone in Low Power Mode or Low Data Mode, in-app browsers), the old code
  took the refusal for a visitor's pause and left the poster for good. Now: muted is set as a property and as an
  attribute (with playsinline) before every start; after a refusal the first tap, click or key anywhere on the page
  starts it, Play shows meanwhile; it starts again on return to the tab or app; a start cut short while loading tries
  again on canplay. Reduce motion unchanged: the film waits for Play.
- Scrolling: the investment mesh gradient (MeshBg) and the wave lines of the footer and menu (Waves) drew every frame
  while the thumb scrolled. They now skip their frames while the page scrolls and 200 ms after (scrolling.ts); the mesh
  also runs at about 30 fps. The clock waits, so nothing jumps when they resume.
- Places strip on phones: the line keeps two lines' height and the name one line (Bebas at min(44px, 11vw)), so the
  story section keeps one height whatever the place. Before, it changed by up to 44 px each time a place advanced by
  itself, and Safari, which has no scroll anchoring, moved the whole page below by as much.
- Hero: the scroll variable --s is written only when it changes, so the hero costs nothing once off screen.
- Measured with a thumb robot (390 x 844, DPR 3, CPU 4x slower, slow 280 px strokes at 320 px/s, no scroll anchoring,
  bottom bar folding and coming back): frames over 25 ms 169 to 26 going down and 145 to 9 going up; 95th percentile
  33.4 to 16.8 ms. 360 and 430 alike. Film robot: plays by itself at 360, 390, 430; with autoplay refused, plays after
  one tap (before: stayed on the poster). Details in QA_REPORT.md.
- Limits: no iPhone or Safari here (Chromium only). The layout shift of about 0.25 the robot records when the bottom
  bar comes back comes from its own viewport resize (svh moves in Chromium, not in Safari): 0 without it. One major
  garbage collection per pass (68 ms at 4x) remains.

## V29, 29 Dec 2026: current photos and films, "Be part of K-Club Ubud", the loading curtain (preview only)

The client's third review of V28 (29 Dec, 4:33 PM Makassar time). Branch `v28`; preview at `preview.html?v=31`.
Production is unchanged (V26).

- Opening (Hero28): the doors stay shut one second once the fonts and the aerial are in, then part a little at a time
  while the film loads, the share ready to play counted in Bebas between COC and OON; at 100% they open in one move
  (all the way on phones, to the edges of the upright film on computers) and the film shows. The film now starts
  loading at once instead of after load + 1.2 s. Problem: the client wanted it to open by itself, faster, with a
  loading percentage. Count: at most 100% per 0.9 s, buffer of 2 s or "can play" counts as ready, opens after 6 s
  whatever the network. Reduce motion: open at once, film waits for Play, nothing preloaded.
- Story title "The K-Club story" became "Be part of K-Club Ubud" (client: invest in something that already exists).
  The two paragraphs became one line and four dated figures in Bebas: IDR 129.5B revenue and 67% rooms occupied in
  2024 (K-Club October Update), 41 pool villas, Kanva suites and Invisible Villas, 80 to 91% of Mekar therapist hours
  booked January to May 2026 (wellness deck v4, see wellness-site/v4/docs/FINANCIAL_DATA.md). No guest count: none
  dated was found. Left shade darkened so the small labels read on bright photos.
- Places: the wellness photos showed the earlier bamboo design (client: "c'est vieux"); replaced by a film and four
  stills from the wellness film of 22 Sep 2026 (logo cropped out). Kraton: a Kabana kitchen film and three close-ups
  of plates (Drive, Kabana/March 2025/Food, logo frames left out). Invisible Villa: a film of the glass lounge and two
  new stills (film of 30 May 2026, Kanva logo cropped out), the three older photos removed, the first kept. Yoga shala:
  a film (Yoga Shala Mekar, 23 Mar 2026). K-Club Ubud: a film from the K-Club film of 27 Mar 2026. Cocoon villas no
  longer scrolls to the villa pages: it shows a film of each Cocoon (Kokoon from above, Elegant by day).
- Films (Film.tsx): muted, play only while chosen and on screen, rest on their poster otherwise; a film shows for its
  own length (at least 4.5 s). Data Saver gets posters only. A small triangle marks a film among the thumbnails.
- Kokoon: a film slide (the official walkthrough, 6 to 24.5 s, smoothed with optical flow since it drops one frame in
  five; the opening and closing shots of the villa on its stone wall left out), the foyer between the two wings (the
  client asked for the middle corridor; frame from the official walkthrough, no generation), the shower (official
  clip A13). Elegant Cocoon: a film slide (official "Cocoon 2 - Updated", 2.4 to 12.6 s). Film slides keep the plan
  beside them with every camera point. Rooms gain Film (both) and Foyer (Kokoon).
- Offscreen photos wait: story and villa photos are lazy and their "next photo" fetch starts once the section is near,
  so the opening film loads first (measured on a 6 Mbps link: the doors open about 1 s sooner).
- Media: `assets/v29/` (9 films, 1 to 4.5 MB, and 15 stills; thumbnails in `t/`). Script: /tmp/v29/media.py in the
  session (sources listed above).
- QA: see QA_REPORT.md. Limits: not tested on real phones, Safari or iOS; the K-Club price feed cannot be reached
  from the build machine.

## V28, 29 Dec 2026: the client's revision of the page (preview only)

The client reviewed the atelier on 29 Dec (2:53 PM and 3:19 PM Makassar time) and validated mockups before the build
(hero H, story with places, both villa pages). Branch `v28` (from `atelier`); preview at `preview.html?v=30`, the
atelier preview kept at `preview-v29.html`, V27 at `preview-v27.html`. Production is unchanged (V26).

- Opening: the square frame is gone (client: "J'en peux plus de ça avec le carré"). The 4K aerial is cut down the
  middle into two doors that part on arrival over the top-down film; COCOON splits into COC and OON, each half riding
  on its door, and the doors keep parting as the page scrolls. Reference: Curtain Split Hero on 21st.dev (id 39045).
  The plain HTML poster of V27 (`#hero-still`) is no longer written; the aerial is preloaded instead.
- Removed at the client's request: the section menu bar, the wellness block, compare, 360 tour, 3D model, ownership
  (blocks 05 to 09 of the atelier). The old components stay in the repository, unused.
- Story and resort plan joined (blocks 02 and 04): photos of each place fill the screen one after the other, the list
  on the right follows; "Resort plan" shows the places as numbered pins, a pin opens its photos, which also run by
  themselves. The "Cocoon villas" place has no photos of its own and links to the two villa pages, so no photo
  appears twice. This changes the master plan that was locked since V23c: the client asked for it in words on 29 Dec.
- Kokoon and Elegant Cocoon on full pages: photos in a tall column with thumbnails, facts, rooms, floor plan. A photo
  taken from a place in the villa lights that place on the plan with the camera's field of view (placed from the
  furniture, since the renders sometimes mirror the plan). A close-up lists what it shows, numbered as on the photo,
  instead of the plan. Areas read on the October floor plans.
- Investment scheme rebuilt from the sales team's financing brochure (17 Dec 2026): down payment €250,000 to
  €300,000, balance at 0%, €1,000 a month to the owner from opening, the rest of the net rental income pays off the
  balance, projected return 10% to 18% (client), default 15% (K-Club page: "15-16% Projected ROI"). Euros at the
  client's request (the brochure is in dollars). Tabs Kokoon and Elegant Cocoon only, no compare. Background: a slow
  mesh gradient in the site's colours (after Paper Mesh Gradient on 21st.dev, id 17795), still with Reduce motion,
  `assets/v28/grad.webp` without WebGL.
- Error corrected: the old simulator used K-Club's example of €150,000 down, €499,000 resale, +€150,000. That example
  belongs to the Biohacking Residence, not to the Cocoon villas.
- Questions and the enquiry grouped (client: as on the K Club Cemagi site), the couple on the deck behind. Longer
  answers, two new questions (payment plan, return guaranteed). The form asks one thing per step: villa, then when
  and the document currency, then the contact details; same fields and checks, same handler. A preview build shows
  the confirmation without any request.
- Menu: same items, on a bar that fades from dark to clear; the Villas panel, the phone sheet and the footer sit on
  thin wave lines that move away from the pointer (after Wave Lines on 21st.dev, id 39083). Footer cut to two rows.
- Refused renders checked: none of the sunset renders is used (perceptual hash against `photos/compare`,
  `assets/project/kokoon.webp`, `elegant.webp`, `assets/stills/elegant-sunset-*`).
- Checks: QA_REPORT.md, "V28".

## Atelier 2, 28 Dec 2026: the site live beside the list of its sections (preview only)

The client opened the first atelier (28 Dec, 7:43 PM) and asked again for "something interactive where I can change
all the sections, move them up, down". Problem: the first board covered the site, so a move could not be seen while it
was made. Preview at `preview.html?v=29&atelier`.

- `?atelier` now opens a studio: the real site in a frame on the left (`?atelier&frame`), the list of the 13 sections on
  the right (below on screens 900 px and under), Ordi / Téléphone switch for the frame (390 px).
- In the list: Monter / Descendre, Cacher, Note, drag by the grip (mouse also by the picture), click the picture to
  scroll the site to that section. After every move the site scrolls to the section that moved and outlines it.
- On the site itself: a bar at the bottom names the section on screen (the last one whose top is above 40% of the
  window, thin outline) with Monter, Descendre (both skip hidden sections) and Cacher. The list follows and marks that row.
- Studio and page talk by `postMessage` (same origin only); the studio keeps the choice (`localStorage`, share link).
  `?atelier&frame` alone still works, with a "Toutes les sections" button back to the studio.
- Checks: QA_REPORT.md, "Atelier 2".

## Atelier, 28 Dec 2026: a board to move, hide and annotate the blocks of the page (preview only)

The client asked (28 Dec, 7:09 PM Makassar time) for "a small whiteboard" to change the blocks of the site easily, and
chose on 28 Dec the option "Mode atelier sur le vrai site": a board over the real page, the page moving at once,
nothing live without his go. Source on branch `atelier` (from `v27`); preview at `preview.html?v=28&atelier`, the V27
preview kept at `preview-v27.html`. Production is unchanged (V26).

- Problem it solves: the client could only ask for a new page order in words; now he sees the real page in the new
  order and sends it back in one copy.
- Without `?atelier` the preview is V27 exactly: same markup in `.after-film` at 1440 and 390 (compared with the
  published V27 preview), same block positions. The production build has no atelier code (no chunk, no string).
- The board (`landing/src/atelier/Atelier.tsx`, `atelier.css`), opened by the Atelier button bottom left:
  13 cards (hero and footer fixed, 11 movable blocks), each with a picture (`atelier/*.webp`, 640×400, taken from
  the preview at 1440×900 with no seeded prices; the tour picture uses `views/kokoon-lounge.webp` because the
  viewin360 frame does not load in the test browser), Glisser (whole card with a mouse, the grip by touch),
  Monter / Descendre, Cacher, Note, Voir (closes the board, scrolls to the block, outlines it for 1.6 s).
  Copier pour Claude copies the order, the hidden blocks, the notes and the share link as plain text.
  Lien à partager copies `#atelier=<code>` (a hash, never sent to a server). Tout remettre. The choice is kept in
  `localStorage` (`cocoon-atelier`).
- To make the blocks movable, three sections render their parts separately in atelier mode only:
  `StoryRedesign` = `StoryPhoto` + `MasterPlan` + `WellnessBrief`; `TourChapter` takes `model={false}`;
  `OwnershipRedesign` takes `simulator={false}`. Two rules keep the look of the parts once out of their section
  (`atelier.css`): the "Planned" tags of the map keep `margin-left: 1.04em` (Story.css `#story em`), and the 3D model
  right after the tour keeps its rule and gap (redesign.css `#tour.rd #model-tour-section.rd`).
- Applying a layout the client sends: change the order in `App.tsx` (and in `BLOCKS` in `Atelier.tsx`), then the
  normal release steps. A split section (story, tour, ownership) placed apart needs the same split in production.
- Limits: the viewin360 tours may reload when their block moves; with a block hidden, the menu link to it does nothing.

## V27, 23 Dec 2026: the logo centred over the film, the Wellness expansion and Explore more (preview)

Client brief "COCOON V27, HERO LOGO & INTERACTIVE VIDEO REFINEMENT" (23 Dec, 4:42 PM Makassar time). Only the hero
changes. Source on branch `v27` (from `v26`); preview at `preview.html?v=27`, V26 preview kept at `preview-v26.html`.
Production stays V26 until the client says go. Evidence: `/mnt/project-files/cocoon-v27/` (boards, two recordings).
Results in QA_REPORT.md.

- Before (V26): the film filled the screen inside a 2.5% inset that opened by 30% of a screen of scrolling; the
  lockup sat bottom left; no pin.
- Now, composed like the approved Wellness hero (the client's local reference `127.0.0.1:4387/?review=v3#hero`,
  vanilla `hero.js`, read directly):
  - Behind: the top-down aerial still (`films/aerial/top-*`, 3840 px master, 1280 to 3840 wide and 810 / 1215 tall
    copies, AVIF and WebP), natural colour, opacity 0.34 over `#0b0c0b`, stepping back to 0.22 as the film opens.
  - Centre: the V26 film (same files, same playback) in a square cornered rectangle cut by `clip-path: inset()`:
    23% / 13% of the screen on wide screens, 13% / 14% at 900 px and under, 8% / 14% at 700 px and under (the
    Wellness numbers). Thin optical edge (the Wellness inset shadows) and, with a mouse, a light that follows the
    pointer and a turn of about one degree.
  - The lockup: the same four parts, fonts and relationships, measured against V26 (QA_REPORT.md), centred and scaled
    as one unit by `--F` (COCOON's size): `min(26.5vw, 43svh)` on wide screens, `min(34vw, 33svh)` at 820 px and under,
    `min(26.5vw, 33svh)` on phones held sideways (below the menu). "Introducing" and the signature keep their V26
    ratios to COCOON (0.124 and 0.065, phones 0.212 and 0.141) with the original floors (22 / 14 px, 20 / 14 px).
  - Explore more: the Wellness glass button (thin translucent border, a reflection that crosses on hover, chevron
    that drops 3 px, press scale 0.975, 48 px tall, site sans), centred under the lockup. It scrolls smoothly to the
    Story and moves focus to its heading; the address does not change. Shown with the signature.
- Scroll (Wellness timing, one sticky stage in a rail 172 svh tall, 155 svh at 700 px and under): up to 25% nothing
  moves; 25% to 80% the rectangle opens; 42% to 80% the aerial steps back and the rectangle's edge dissolves into the
  full screen; 62% to 84% the words fade and rise 2.5 svh; 82% to 100% the Story rises over the film through a soft
  mask; at 100% the stage is hidden and the film pauses. Fully reversible: every value is computed from the scroll
  position, nothing is stored. Written as CSS variables from Motion's `scrollY`; no React render while scrolling.
- Why the page now holds for 1.72 screens: the brief asks for the Wellness expansion stages at 25 / 50 / 75 / 100%,
  which need scroll distance. This replaces the V26 rule "never pin the page or add scroll distance". Still no wheel
  or touch listener, no preventDefault on gestures, no scrollTo, no content lock, no seeking of the film.
- Shade: only while it is the rectangle, a vertical band over the film (0.24 at the top, 0.32 behind COCOON, 0.4 near
  the bottom) so the words read on the light rooms; it fades out as the rectangle opens.
- Speed: the film and the aerial now load 1.2 s after the page has loaded (or at the first scroll, tap or key).
  Before, the film started as soon as the app ran, and Lighthouse counted it into the first paint on phones (V26
  live measured locally: 65, LCP 10 s). The first poster is cut 1 px wider than the frame so Chrome keeps it as the
  main paint when the app moves it into the frame.
- Keyboard order: menu, Explore more, Pause, then the page (the menu moved before the title in the markup).
- A visit that opens at `#story` no longer downloads the film until the hero is scrolled back into view (V26 did on
  phones: the stage behind the Story counted as visible).
- From 21st.dev: Scroll Expansion Hero (id 1932, https://21st.dev/@arunachalam/components/scroll-expansion-hero)
  for the growing media, backing and title; Liquid Intelligence Hero (automateflows) and Solaris Liquid Glass Hero
  (systra-tools) through the Wellness adaptation (optical edge, pointer light, glass button). Left out: the canvas
  refraction strips of the Wellness edge (they would freeze one frame over a moving video), the words sliding apart,
  the demo date and "scroll to expand" lines, YouTube and next/image.
- Glass: the brief asks for the Wellness liquid glass Explore more button; it is the only glass on the page.
- Limits: the film is the client's 720p take (V25 choice, no upscale): on screens 1920 px and wider it is shown at
  about 2.7 times its size and looks soft. On the brightest frames (sky, white curtains) "Introducing" drops under
  3:1 in 4 of 37 samples at 1440 (QA_REPORT.md). Safari, Firefox, real Edge and physical phones were not tested.
- Files: `landing/src/components/CocoonHero.tsx`, `cocoon-hero.css`, `ui/scroll-expansion-hero.tsx`, `.css`,
  `landing/src/hero-poster.ts` (CUT replaces INSET), `landing/src/property.ts` (`heroFilm.backdrop`, place centre).

## V26, 23 Dec 2026: the hero is one native video in the Scroll Expansion Hero frame

Client brief "Cocoon V26 Production Prompt" (23 Dec, 2:58 PM Makassar time). Client choices the same day: the upright
V25 take on every screen, and release once the checks pass. Source on branch `v26` (V25 included); preview at
`preview.html?v=26`, V25 preview kept at `preview-v25.html`. Evidence: `/mnt/project-files/cocoon-v26/` (before,
after, recordings).

- Before (V25): 445 WebP frames on a canvas, the scroll position picked the frame, and the hero pinned the page for
  6467 px of scrolling at 1440×900.
- Now: one HTML5 video (muted, inline, looped, kept mounted) inside an adaptation of the 21st.dev Scroll Expansion
  Hero (https://21st.dev/@arunachalam/components/scroll-expansion-hero, id 1932). The video keeps its own clock. The
  scroll only opens the frame: set in 2.5% of the width on screens wider than tall (1.5% at 820 px and under), fully
  open after 30% of a screen of scrolling, while the near black backing goes. The page scrolls as any page: no pin, no
  added scroll distance, no wheel or touch listener, no preventDefault, no scrollTo, no snapping, no seeking. The page
  after the hero now starts one screen down.
- Why: the brief asks for a native video and that component, and removes the frame path (445 requests, 35 MB).
- Films, all cut from the V25 master (720×1280, 24 fps, 37 s, no sound) by `landing/scripts/hero-film.py`, which
  rebuilds every file byte for byte. H.264 High, faststart, no audio track.

  | File | Used for | Size |
  | --- | --- | --- |
  | `films/loop/film-720.mp4` | upright screens | 16.1 MB |
  | `films/loop/band-720.mp4` | screens wider than tall: a 720×540 band that follows the V25 chapter heights | 8.1 MB |
  | `films/loop/film-480.mp4`, `band-480.mp4` | Data Saver or a 2g/3g connection | 4.96 MB, 2.65 MB |
  | `films/loop/poster-720.*`, `band-poster-720.*` | first frame, AVIF and WebP | 117 / 163 KB, 49 / 68 KB |

- Loop: the last second crossfades into the first frame and holds it for 4 frames; last and first frame match at
  42 dB PSNR (480 copies 38 dB). No black frame at the seam.
- The variant is picked once per page. Chrome's reported speed is not used: it reads about 1.5 Mbit/s before it has
  measured anything, which sent the 480 copy to fast connections in testing.
- Poster: the first frame is in the page HTML, preloaded, in the same frame box as the video, before the app starts.
  The video fades in on its first presented frame. The poster is 1 px narrower than the screen until the first input
  so Chrome can count it as the largest paint.
- Pause / Play: one button beside Reduce motion ("Pause the film", "Play the film"). A pause is kept when the visitor
  scrolls away and back. Reduce motion: no video request, frame open, words at once; Play still works. Autoplay refused
  or file error: the poster stays and the button reads Play. Off screen or tab hidden: paused, then resumed from the
  same time only if it was playing.
- Title: one H1 (screen readers), the lettering exactly as before, no word moves sideways.
- Deviation: "Introducing" and "the" carry the text shadow the signature already had (0 1px 14px, 45% black). Problem:
  over the film's light rooms "Introducing" fell to 1.6:1 against the bright part of the frame behind it at 1440 px
  (24 of 74 half-second samples under 3:1). A stronger shade did not reach those words without darkening the film.
- Removed: `CinemaHero.tsx`, `FilmHero.tsx`, `cinema-hero.css`, `cinema.ts`, `cinema-still.ts` and the `cinema`
  config. `films/journey/` stays on `main` only for `preview-v25.html`; the live page never requests it.
- Files: new `components/ui/scroll-expansion-hero.tsx` and `.css`, `components/CocoonHero.tsx`,
  `components/cocoon-hero.css`, `hero-poster.ts`, `scripts/hero-film.py`, `eslint.config.js`; changed `App.tsx`,
  `property.ts` (`heroFilm`), `vite.config.ts` (poster preload and inline poster).
- Lint: there was no ESLint config, so `npm run lint` could not start. Added a flat config (typescript-eslint,
  react-hooks). The V26 files pass. 13 findings (10 errors, 3 warnings) remain in older files V26 did not touch
  (`Choice.tsx`, `PriceChart.tsx`, `Views.tsx`, `redesign/Simulator.tsx`, `redesign/interactive.tsx`, `redesign/ui.tsx`,
  `enquiry.ts`), left as they are.
- Limits: the source is 720p, not native 4K. On wide screens the band is 720×540, shown about 2.7 times larger at
  1920 and 5.3 times at 3840, so it is soft there. On wide screens the title still loses contrast during the
  brightest rooms (QA.md has the numbers); a darker shade would darken the film, so it waits on the client. Scroll position is not restored on reload or Back, as in V25 and V23c.
- Released 23 Dec 2026 on the client's go: `main` `550b91f`, Cloudflare deployment `89217666`. Rollback: deployment
  `98cd225e` or `main` `ea36fa3` (V23c).

## V25, 23 Dec 2026: the hero plays the client's top-down film

Client request (23 Dec, 2:08 PM Makassar time): use the new top-down hero film and push it to V25. Production stays on
V23c until the client says go. Source on branch `v25` (V24 included); preview at `preview.html?v=25`; V24 preview kept
at `preview-v24.html`.

- Before: opening still = the Kokoon film's first frame upscaled to 4K (16:9), then 312 frames of the Kokoon film
  (chapters Aerial, Villa, Terrace, Lounge, Study, Bedroom, Bathroom, Pool).
- Now: the client's film (Drive, Higgsfield, one continuous take, 37 s, 720×1280, 24 fps, no sound), every second frame
  (445 WebP frames, 35 MB, in `films/journey/`), opening still = its first frame (`still-720`, AVIF 116 KB).
  Chapters: Aerial, Villa, Entrance, Lounge, Stairs, Bedroom, View, Estate. The fast first descent (frames 13 to 60)
  gets more scrolling. Title, words, controls and timing unchanged.
- Why: the client supplied the film and asked for it. Upscaling to 2K for laptops was offered (under 30 credits); the
  client chose to keep the 720p file as it is.
- Upright frames on wide screens: a laptop shows a 16:9 band of each 9:16 frame (about a third of its height,
  enlarged about 2.7 times at 1920). Each chapter sets the band's height (`focus`) so the villa, the people and the
  stairs stay in view. Phones show the whole frame, centred.
- Speed fix found while testing: the first 37 frames were fetched right at load, and Lighthouse counted them against
  the first paint in half the phone runs (LCP 2.0 s or 6 s). They now wait 1.2 s after load, or start on the first
  scroll. Five phone runs after: score 97 to 98, LCP 2.0 s each time (V24 preview: 95, 2.4 s). Desktop 100, LCP 0.5 s.
- Files: `landing/src/property.ts` (cinema), `cinema.ts`, `cinema-still.ts` (`stillPlace`), `components/CinemaHero.tsx`,
  `vite.config.ts` (preload and inline placement), `films/journey/`.
- QA: hero checks at 12 sizes (320×568 to 3840×2160, touch and mouse): title whole, controls on screen and uncovered,
  Skip lands after the film, scroll back to the top. Whole film scrubbed in 2 svh steps at 390 and 1440: the drawn
  frame equalled the wanted frame at all 308 and 310 steps. Checked in the client's browser at 1024×768 and 390×844.
- Limits: softer than the 4K film on laptops and large screens (720p source, no upscale by choice). Not tested on
  Safari, iOS, Firefox or a physical phone.

## V24, 23 Dec 2026: every device (responsive, touch and usability corrections, not a redesign)

Client brief "Universal responsive design and device compatibility" (23 Dec, 11:20 Makassar time). Production stays on
V23c until the client says go. Source on branch `v24`; preview at `preview.html?v=24` (bundle `opening/app-Bi3f36ez.js`). Evidence: `/mnt/project-files/cocoon-v24/` (before and after boards, recordings).

Each issue: device and browser, size, problem, correction, evidence, result, limits. "Emulated" = Chrome with phone or
tablet emulation (touch events, coarse pointer); "mouse" = Chrome at that window size with a mouse (the client's
devtools check); "real" = the client's own Windows browser.

1. Master plan, 360×780, mouse (client report). The floating card ran up to 164 px outside the map and the description
   was cut. Correction: on screens up to 1100 px and on touch screens the card is sized to the map and placed beside,
   above or below the pin where it fits. Evidence: `before-after-360x780-2.jpg`, `master-plan-360-mouse-live-vs-v24.mp4`.
   Result: 0 px outside the map for all eight places. Limit: none found.
2. Master plan, 390×844, mouse (client report). The card covered most of the photo (up to 177 px outside the map).
   Same correction; the card now covers 20 to 35 % of the map. Evidence: `before-after-390x844-0.jpg`.
3. Master plan, 768×1024, mouse and touch (client report). Numbered pins sat on the card's text (pins were drawn above
   the card). Correction: on these screens the card is drawn above the pins, the chosen pin above the card.
   Evidence: `before-after-768x1024-0.jpg`, `-5.jpg`, `v24-tablet.mp4`. Result: no pin on the text at any size.
4. Master plan, 320×568, emulated touch. A tap on The wellness opened Akar Restaurant: the two pins' 40 px square tap
   areas overlapped. Correction: pins up to 820 px are 44 px round tap circles. Evidence: `before-after-320x568-1-touch.jpg`.
   Result: each pin opens its own place at 320 px.
5. Master plan, phones and touch tablets. The card sat under the map (V23c phone layout), away from the aerial.
   Correction: the floating card over the aerial, as on desktop, with a close button, Prev and Next (maps 480 px and
   wider), Escape, tap on the bare photo or off the map to close, and a scroll that brings the whole card on screen
   after a tap. Evidence: `master-plan-phone-390-live-vs-v24.mp4`. Result: all eight places pass at 16 touch sizes
   and 7 mouse sizes (QA.md). Limit: on maps under 480 px the card can hang up to 48 px below the photo for
   The wellness, into the empty space under the map; Prev and Next are hidden there to keep the card small.
6. Touch targets, every phone and tablet, emulated touch. 28 targets were under 44 px: hero Skip (42 px wide), the
   section links and footer links (40 px tall), Reduce motion in the footer (32 px), the villa Film button (32 px wide),
   the K-Club price link (27 px) and the WhatsApp link in the form (18 px). Correction: 44 px on touch screens only,
   links in sentences grow without moving the text. Result: 0 targets under 44 px at 17 touch sizes. Limit: the
   calculator handles stay 24 px to the eye; their whole 48 px track takes the touch.
7. Master plan, phones and tablets, real browser (768, mouse). The first card opened on an empty dark frame while
   its photo loaded (full photos, 87 to 540 KB each, 1.7 MB for the eight). Correction: phones and tablets load
   copies with a 420 px short side (`assets/project/m/`, 430 KB for the eight), fetched as the map comes within
   600 px. Desktop keeps the full photos, also fetched as the map comes near (the first hover on the live site
   showed the same empty frame). Result: all eight photos are in before the first tap or hover.
8. Desktop above 1100 px with a mouse. Unchanged: card size and place match production for all eight pins at 1280,
   1440 and 1920. Limit: as in production, a pin can sit on the desktop card's text for some places (for example
   Mekar Jungle Spa at 1920); left as approved, since the brief says to keep desktop exactly.

Checked and found right, nothing changed: hero (title whole, Play, Skip, Full screen on screen and uncovered at
13 sizes from 320×568 to 3440×1440, Skip and scroll back), compare drag and calculator slider by touch (vertical swipes
still scroll the page), the 3D model (works, and shows its own message without WebGL), the form (inputs 20 px, every
field and the send button reachable with the keyboard open, mocked send only), no sideways scroll and no layout shift
at any size, 200 % zoom (640×360, 720×450, 960×540).

Files: `landing/src/components/redesign/Sections.tsx` (MasterPlan), `redesign/interactive.tsx` (`useMedia`),
`redesign/redesign.css` (V24 blocks at the end; unused `.mp-card-static` rules removed), `assets/project/m/` (eight photos).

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
  `perf-agents` 50e571a, `preview-redesign` aff2216. The client deleted five of them on 23 Dec 2026;
  `codex/house-preview` was still there at the last check. Kept in any case: `main` (production),
  `modules-v7` (V21 rollback), `v22` (rejected V22, reference), `v23` (V23c source), `v24` (current work).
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
