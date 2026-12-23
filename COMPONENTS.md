# COMPONENTS.md

Where each part of the page lives, and the 21st.dev reference behind each interaction.
Only references that are in the code are listed as used. Researched but not used is marked so.

## Page

`landing/src/App.tsx` renders, inside `CinemaHero`: `EstateNav`, `StoryRedesign` (story, master plan, wellness),
`Units` (compare), `TourChapter` (360 tour and 3D link), `OwnershipRedesign` (ownership and simulator), `FaqRedesign`,
`Reserve` (enquiry form), `Footer`. Sections that do not read the villa choice are wrapped in `memo`.

The chosen villa (`stay.unit`) is shared: the compare's Ask buttons, the simulator tabs, the tour tabs and the form all
read and set it, and it is kept in `localStorage` under `cocoon-villa`.

## Components

| Component | File | What it does |
| --- | --- | --- |
| CinemaHero | `components/CinemaHero.tsx`, `cinema.ts`, `cinema-still.ts` | Aerial still, then the film as whole frames decoded off the main thread (`createImageBitmap`). V25: one frame size (`property.cinema.width` 720, `aspect` 9/16) in `films/journey/`; without `width` the older sets apply (`hd` 2560, `m` 1600, `s` 864×1440 phone slices). `stillPlace` places the still and every frame (same sum inline in the page before the app loads). First frames are fetched 1.2 s after load or on the first scroll. `?probe` exposes `window.__cine`. |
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
