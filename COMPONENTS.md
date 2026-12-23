# COMPONENTS.md

Where each part of the page lives, and the 21st.dev reference behind each interaction.
Only references that are in the code are listed as used. Researched but not used is marked so.

## Page

`landing/src/App.tsx` renders, inside `CocoonHero`: `EstateNav`, `StoryRedesign` (story, master plan, wellness),
`Units` (compare), `TourChapter` (360 tour and 3D link), `OwnershipRedesign` (ownership and simulator), `FaqRedesign`,
`Reserve` (enquiry form), `Footer`. Sections that do not read the villa choice are wrapped in `memo`.

The chosen villa (`stay.unit`) is shared: the compare's Ask buttons, the simulator tabs, the tour tabs and the form all
read and set it, and it is kept in `localStorage` under `cocoon-villa`.

## Components

| Component | File | What it does |
| --- | --- | --- |
| CocoonHero | `components/CocoonHero.tsx`, `cocoon-hero.css`, `hero-poster.ts` | The hero (V26). Picks the film once (band for screens wider than tall, upright film otherwise, 480 copies for Data Saver or 2g/3g), holds the poster, the title, the opening sequence of the words and the Pause / Play button. The video source is set on window load or the first scroll, wheel, touch or key, and only while the hero is on screen. Playback: `chosen` (the visitor's Pause or Play), `blocked` (autoplay refused or the file failed), `offscreen` (IntersectionObserver), `document.hidden`; `sync()` plays or pauses from those and nothing else, never seeks. |
| ScrollExpandMedia | `components/ui/scroll-expansion-hero.tsx`, `.css` | Adapted 21st.dev Scroll Expansion Hero. The media frame is clipped in by `--k × inset` and `--k` falls from 1 to 0 over `openOver` (0.3) of a screen of scrolling, through Motion values (`useScroll`, `useTransform`), so no React render while scrolling. Moves the poster the page painted (`#hero-still`) into the frame. The video is muted, inline, looped, `preload` none until it has a source, `aria-hidden`. |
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

## 21st.dev references

| Interaction | Reference | Used how | Changes made | Performance | Phone |
| --- | --- | --- | --- | --- | --- |
| Hero media frame | https://21st.dev/@arunachalam/components/scroll-expansion-hero (Scroll Expansion Hero, ScrollExpandMedia, id 1932) | V26: the media set in from the edges that opens as the page scrolls, the dark backing, the title over the media, the page after it in `children` | No wheel or touch handlers, no preventDefault, no scrollTo, no waiting for the media to open before the page scrolls, no extra scroll distance; the opening is a clip-path on the frame (not a width and height animation); the inset is 2.5% / 1.5% instead of a small centred box; the title keeps the site's lettering and never slides sideways; the demo date and "scroll to expand" lines, YouTube embeds and next/image are left out | Clip-path only, one CSS variable per scroll frame; rapid scroll rAF p95 16.8 ms | Same, 1.5% inset |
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
