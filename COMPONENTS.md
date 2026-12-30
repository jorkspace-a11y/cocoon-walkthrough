# COMPONENTS.md

Where each part of the page lives, and the 21st.dev reference behind each interaction.
Only references that are in the code are listed as used. Researched but not used is marked so.

## V28 page (branch `v28`, 29 Dec 2026)

| Component | File | What it does | Reference |
| --- | --- | --- | --- |
| Nav28 | `landing/src/v28/Nav28.tsx` | Fixed bar fading to clear, Villas panel, phone sheet | Wave Lines (21st.dev, id 39083) behind panel and sheet |
| Hero28 | `landing/src/v28/Hero28.tsx` | Aerial cut into two doors over the film, COC / OON on the doors | Curtain Split Hero (21st.dev, id 39045) |
| Story28 | `landing/src/v28/Story28.tsx` | Story, places that change by themselves, resort plan with pins and a popup | Client's wellness site gallery |
| Villa28 | `landing/src/v28/Villa28.tsx` | Full page per villa, camera and field of view on the plan, numbered close-ups | Mockups validated 29 Dec |
| Film | `landing/src/v28/Film.tsx` | V29 muted film from assets/v29: plays only while chosen and on screen, poster otherwise | Client, 29 Dec 4:33 PM |
| Scheme28 | `landing/src/v28/Scheme28.tsx` | Payment plan: plan line (down payment, 1,000 a month, time to pay the balance, income after), curve, table of what was paid at 1, 2, 6 months and 1, 2, 3, 5 years linked to the curve, sliders, live K-Club prices | Financing brochure, 17 Dec 2026; client, 30 Dec 2:55 PM |
| MeshBg | `landing/src/v28/MeshBg.tsx` | WebGL mesh gradient behind the investment scheme, about 30 fps, paused while the page scrolls (scrolling.ts) | Paper Mesh Gradient (21st.dev, id 17795) |
| Ask28, Dock | `landing/src/v28/Ask28.tsx` | Questions, three-step enquiry, contact links, floating WhatsApp and email | K Club Cemagi site |
| Foot28 | `landing/src/v28/Foot28.tsx` | Two-row footer on the wave lines | Wave Lines |
| Waves | `landing/src/v28/Waves.tsx` | 2D canvas lines that move away from the pointer, paused while the page scrolls, still with Reduce motion | Wave Lines |

The sections below describe the V27 page (production is V26).

## Page

`landing/src/App.tsx` renders, inside `CocoonHero`: `EstateNav`, `StoryRedesign` (story, master plan, wellness),
`Units` (compare), `TourChapter` (360 tour and 3D link), `OwnershipRedesign` (ownership and simulator), `FaqRedesign`,
`Reserve` (enquiry form), `Footer`. Sections that do not read the villa choice are wrapped in `memo`.
In a preview with `?atelier`, the same parts render one by one in the order the Atelier board holds (see Atelier below);
`StoryPhoto`, `MasterPlan`, `ModelTour` are exported for that, and `TourChapter` / `OwnershipRedesign` take
`model` / `simulator` (default `true`).

The chosen villa (`stay.unit`) is shared: the compare's Ask buttons, the simulator tabs, the tour tabs and the form all
read and set it, and it is kept in `localStorage` under `cocoon-villa`.

## Components

| Component | File | What it does |
| --- | --- | --- |
| CocoonHero | `components/CocoonHero.tsx`, `cocoon-hero.css`, `hero-poster.ts` | The hero (V27). Picks the film once (band for screens wider than tall, upright film otherwise, 480 copies for Data Saver or 2g/3g), holds the poster, the aerial behind (`property.heroFilm.backdrop`), the centred lockup, Explore more (smooth scroll to `#story`, focus on its heading) and the Pause / Play button. The film and the aerial load 1.2 s after window load or at the first scroll, wheel, touch or key (`whenSettled`), the film only while the hero is on screen and not covered by the Story (`gone`). Playback: `chosen` (the visitor's Pause or Play), `blocked` (autoplay refused or the file failed), `offscreen` (IntersectionObserver), `gone` (the Story covers the screen), `document.hidden`; `sync()` plays or pauses from those and nothing else, never seeks. |
| ScrollExpandMedia | `components/ui/scroll-expansion-hero.tsx`, `.css` | Adapted 21st.dev Scroll Expansion Hero with the Wellness hero's mechanics (V27). A sticky stage (100 svh) in a rail 172 svh tall (155 svh at 700 px and under). One layout effect reads Motion's `scrollY` and writes `--reveal`, `--air`, `--words`, `--fade` (stages in `STAGES`: open 0.25 to 0.8, merge 0.42 to 0.795, words 0.62 to 0.84, handover 0.82 to 1); the frame is `clip-path: inset()` until it merges, then a mask, then nothing; the Story rises through a mask on the picture; `data-gone` hides the stage at the end and calls `onGone`. Pointer light and tilt with a mouse only. Props: `backdrop`, `header` (menu, first for the keyboard), `title`, `overlay` (controls), `still` (Reduce motion: no pin, framed and static). Moves the poster the page painted (`#hero-still`) into the frame. The video is muted, inline, looped, `preload` none until it has a source, `aria-hidden`. |
| StoryRedesign | `components/redesign/Sections.tsx` | Full-width aerial with the story set into it. |
| ScrollRevealImage | `components/redesign/ui.tsx` | Opens the story photo from 88% to full width while scrolling, with a clip (V23), so the text never rewraps. |
| MasterPlan (locked on desktop) | `components/redesign/Sections.tsx`, `redesign/redesign.css` (`.mp-*`, `.mag-pins`) | Pins, index and the floating photo card over the aerial. Desktop with a mouse above 1100 px: production code from `b6c5487`, unchanged (`.mp-card`). Phones, tablets and touch screens (V24): `.mp-card-fit`, sized to the map and placed by `place()` in a layout effect (ResizeObserver on the map and the card, so rotation re-places it), close button, Prev and Next on maps 480 px and wider (container query on `.mp-map`). `desktop = useFinePointer() && useMedia('(min-width: 1101px)')` picks the mode. |
| WellnessBrief | `components/redesign/Sections.tsx` | Floors, lens, three figures. |
| Units + Compare | `components/Units.tsx`, `components/redesign/interactive.tsx` | Split photo, room row, price chart, villa columns, plan and film dialog. |
| PriceChart | `components/PriceChart.tsx` | Both villas' prices from launch to delivery, today marked. |
| Views + Tour360 | `components/Views.tsx` | viewin360 tours behind a Start cover. |
| ModelTour | `components/redesign/Sections.tsx` | Link card to `./model/`. |
| OwnershipRedesign | `components/redesign/Sections.tsx` | Three ownership terms, photo, links. |
| InvestmentSimulator | `components/redesign/Simulator.tsx` | Price path, down payment, return, resale, compare, costs not in the figures. |
| Reserve | `components/Reserve.tsx` | Enquiry form: checks on blur, "x of 5 filled", confirmation with the WhatsApp number. |
| sphere | `sphere.ts` | WebGL 360 viewer; textures decoded with `createImageBitmap`. |
| Atelier (preview only) | `atelier/Atelier.tsx`, `atelier/atelier.css`, repo-root `atelier/*.webp` | Loaded only when the build is a preview (`VITE_PREVIEW`) and the address has `?atelier`, as its own chunk. `AtelierStudio` (`?atelier`, the default export of `App.tsx` is then `StudioRoot`): the site in an iframe (`?atelier&frame`) and the section list (drag with window pointer listeners and hit tests on layout positions, arrows, hide, notes, copy for Claude, share link `#atelier=` base64url JSON, reset, Ordi / Téléphone). `AtelierPage` (`?atelier&frame`): receives the 11 movable blocks from `App.tsx`, renders them in the chosen order as keyed fragments (no wrapper), and shows the bar for the section on screen. Messages: `atelier:plan`, `atelier:show`, `atelier:here`, `atelier:ready`, same origin only. State in `localStorage` `cocoon-atelier`. |

## 21st.dev references

| Interaction | Reference | Used how | Changes made | Performance | Phone |
| --- | --- | --- | --- | --- | --- |
| Hero media frame | https://21st.dev/@arunachalam/components/scroll-expansion-hero (Scroll Expansion Hero, ScrollExpandMedia, id 1932) | V27: a centred rectangle that grows to the full screen as the page scrolls, the backing that steps back, the title over the media, the page after it in `children` | No wheel or touch handlers, no preventDefault, no scrollTo, no waiting for the media to open; a sticky stage in a taller rail instead of holding the page; the opening is a clip-path, then a mask (not a width and height animation); the cut and timing follow the Wellness hero (23% / 13%, 13% / 14%, 8% / 14%); the title keeps the site's lettering and never slides sideways; the demo date and "scroll to expand" lines, YouTube embeds and next/image are left out | Clip-path and masks, four CSS variables per scroll frame; rapid scroll rAF p95 33 ms desktop, 17 ms phone | 8% / 14% cut, 155 svh rail |
| Hero glass edge, pointer light, Explore more | Liquid Intelligence Hero (automateflows) and Solaris Liquid Glass Hero (systra-tools) on 21st.dev, as adapted in the Wellness hero (`hero.js`, `#hero`) | V27: the thin optical edge of the rectangle, the light that follows the pointer, the slight turn, the glass Explore more button | Canvas refraction strips left out (they would freeze one frame over the video); light and turn with a mouse only; the button uses the site's sans | Box shadows and one radial gradient; pointer eased in rAF only while it moves | Edge and button only, no light or turn |
| Story photo reveal | https://21st.dev/@unlumen/components/scroll-reveal-image | Scroll drives the photo open | V23: the width animation became a clip-path on the photo layer, so the text over it stays put | Layout shift during scroll at 360 px went from 0.118 to 0 | Same behaviour |
| Map preview photo wipe | https://21st.dev/@youcefbnm/components/slideshow (Slideshow, id 25998) | Used in V23b only, removed in V23c | The client rejected the V23b preview beside the index; the original floating card and its 0.45 s photo cross-fade are back | | |
| Sliding underline on option rows | https://21st.dev/@microkit/components/microkit-glide-pill-tabs, compared with honest-animated-tabs (https://21st.dev/@connor_b10a638f/components/honest-animated-tabs, the link sent as @honestui) | Existing `useGlide` kept | Not replaced: honest-animated-tabs moves a `layoutId` element and needs @base-ui/react; `useGlide` moves one CSS underline with no extra library and no React re-render | One CSS transition per change | Same |
| Compare slider | https://21st.dev/@diceui/components/compare-slider and the switch of https://21st.dev/@ibrandify/components/before-after-comparison | Existing, kept | V23: no DRAG label; room row added (Outside, Living, Bedroom, Bathroom) whose photos swap only after both are decoded | Tap marks the room at once, the photo changes once decoded | Finger drags from the handle, vertical swipes still scroll |
| Frame tilt | https://21st.dev/@ibelick/components/tilt | Existing, kept | none | Transform only | Off without a mouse |
| Wellness lens | https://21st.dev/@jatin-yadav05/components/image-reveal | Existing, kept | none | | Off without a mouse |
| Word reveal | https://21st.dev/@motiondotdev/components/motion-scroll-word-reveal | Existing, kept | none | Opacity only | Same |
| Figures that count up | https://21st.dev/@unlumen/components/animate-digits | Existing, kept | none | | Same |
| Shared element gallery | https://21st.dev/@jahed/components/shared-element-gallery | Researched, not used | The page has no photo grid that opens to full screen; adding one would be a new visual concept | | |
| Cursor label | https://21st.dev/@anasaran05/components/label-cursor | Removed in V23 | The client asked for no OPEN, DRAG or ZOOM badges | | |

`useMedia(rule)` in `redesign/interactive.tsx` follows any media query; `useFinePointer()` is `useMedia('(hover: hover) and (pointer: fine)')`.
