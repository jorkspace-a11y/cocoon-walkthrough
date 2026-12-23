# DESIGN_SYSTEM.md

Benchmark: the live site https://k-club-cocoon.pages.dev/ (source `modules-v7` at `b6c5487`).
Reference screenshots of it are taken at 1440×900 and 390×844 before each version (see QA.md).

## Protected design register

These are approved. Do not replace them. Refine only when a measured problem asks for it, and log the reason in CHANGELOG.md.

### Art direction
- Photo magazine, dark: photographs carry the page, near black background `#0b0c0b`, warm white ink `#f4f1e8`.
- Big condensed capitals for titles, small plain text for reading, small tracked uppercase labels for navigation inside a section.
- No cards, no gradients except the dark shade photographers use to keep white type readable over a photo.
- Each section keeps its own proportions. Do not force one template on every section.

### Typography
| Role | Font | Where |
| --- | --- | --- |
| Display titles | Bebas Neue (`--font-condensed`), uppercase, line height about .84 to .9 | Section titles (`.mag-h`), villa names, compare names, tour start label |
| Serif | Instrument Serif (`--font-display`) | Hero words "Introducing" and "by KClub Ubud", enquiry form inputs and heading, dialog titles |
| Text | Geist (`--font-sans`) | Paragraphs, labels |
| Small labels | Geist 11 to 12 px, letter spacing .12em to .16em, uppercase | Story places, compare rooms, map numbers, facts labels, links such as "Walk the grounds" |

### Colour tokens (sections with `.rd`)
`--ink #f4f1e8`, `--muted #a9a89f`, `--rule #f4f1e826`, `--bg #0b0c0b`, `--edge clamp(20px, 4vw, 72px)`, `--ease cubic-bezier(.2,.75,.22,1)`.
The chart's second villa colour in the investment comparison is `#d6b98c`.

### Sections, in order (all protected)
1. Hero (V27): composed like the approved Wellness hero. Behind, the top-down aerial still of the estate, natural
   colour, dimmed (opacity 0.34 over `#0b0c0b`). In the centre, a square cornered rectangle (23% / 13% of the screen
   cut from each side on wide screens, 13% / 14% at 900 px and under, 8% / 14% at 700 px and under) holding the
   client's top-down film (one take, 720p, as supplied), one native video on its own clock, looped, muted, with a thin
   optical edge. The lockup is centred across the rectangle and may extend past it: exactly "Introducing" (Instrument
   Serif italic) / "THE" above the start of "COCOON" (Bebas Neue) / "by KClub Ubud" (serif "by", Geist), the V26
   relationships, scaled as one unit. Explore more (the Wellness glass button) sits centred under it. Scrolling
   (1.72 screens, 1.55 on phones) opens the rectangle to the full screen, steps the aerial back, fades the words and
   lets the Story rise over the film. Scrolling never moves the film's time. Screens wider than tall show a 16:9 band
   cut from the upright film along the V25 chapter heights; upright screens show the whole frame. No push-in, no
   zoom, no colour filter. Menu, WhatsApp, Request details stay. One Pause / Play button sits beside Reduce motion.
   Reduce motion: no pin, the framed composition stays as it is and the page scrolls past it.
2. The K-Club story: full-width aerial photo, title and text set into it, small place labels (K-Club Ubud, Morning yoga, Mekar Jungle Spa), link "Walk the grounds".
3. Resort master plan: the aerial photo with numbered pins, the index 01 to 08 with Planned tags, and the floating photo preview over the aerial. See "Resort master plan (locked)" below.
4. The wellness next door: Level 1 to 4, one photo per floor with a second room under the lens, three figures.
5. Compare the villas: the split photo (Kokoon left, Elegant Cocoon right) with the tilt, the Today price chart, availability squares, figures, Ask about, Floor plan, Film.
6. Virtual tour: Kokoon and Elegant Cocoon tabs, the viewin360 tour behind a Start cover, "Open the tour full screen".
7. Walk through Elegant Cocoon in 3D: link to `./model/`, sunset photo with tilt.
8. Villa ownership: 01 Owner stays, 02 Rental income, 03 Financing, photo on the right, Request the ownership documents, See the investment scheme.
9. Investment scheme: the simulator (price path, down payment, return, resale, compare).
10. Questions: numbered accordion.
11. Investment enquiries: serif inputs, villa, currency, timeline, WhatsApp.
12. Footer.

### Resort master plan (locked, client instruction 22 Dec 2026)
The original master plan at https://k-club-cocoon.pages.dev/#plot-map is approved and locked. Its code is the
`MasterPlan` function of production (`modules-v7` at `b6c5487`, `landing/src/components/redesign/Sections.tsx`).
Do not change it unless the client asks for that change.

- Heading "Resort master plan" in the display capitals, on two lines.
- The aerial photo `assets/project/map.webp` (1371 × 1028), its proportions, and the eight pin positions in `places`:
  01 Cocoon villas (planned), 02 The wellness (planned), 03 Villa area, 04 Kraton, 05 Akar Restaurant,
  06 Mekar Jungle Spa, 07 Kanva Luxury Lodge, 08 Invisible Villa.
- The index on the right, 01 to 08, active place in white, the others muted, Planned tags on 01 and 02.
- **The floating photo preview over the aerial is an explicitly approved interaction.** With a mouse, hovering or
  focusing a pin or an index name moves a dark card (`.mp-card`, background `#0b0c0b`, photo, place name in the
  display capitals, one line of text) next to that pin, on the side with more room (`x < 56` puts it on the right),
  aligned to the top, middle or bottom by the pin's height (`y < 34`, `y > 66`). It springs to the new place
  (stiffness 170, damping 24, opacity 0.25 s), the photo cross-fades (0.45 s), and it hides when the pointer leaves
  the map and the index.
- Desktop with a mouse above 1100 px keeps exactly this behaviour (checked against production: same card size and
  place for all eight pins at 1280, 1440 and 1920).
- **Phones, tablets and touch screens (V24, client brief of 23 Dec 2026).** The same dark card floats over the aerial
  (`.mp-card-fit`), never under the map. It is sized to the map (`min(100% - 16px, 460px)`, photo on the left, text on
  the right) and placed by script beside, above or below the chosen pin, wherever it fits inside the map; the chosen pin
  is drawn above the card, the other pins pass under it, so no number ever sits on the text. It has a close button,
  and Prev and Next when the map is 480 px wide or more. It opens on a tap, a click, keyboard focus, or a mouse resting
  90 ms on a pin; it closes with the close button, Escape, a tap on the bare photo or off the map, or the mouse leaving
  the map. On maps under 480 px wide the card may hang up to 48 px below the photo, into the empty space under it, when
  that is the only way to keep the chosen pin clear (The wellness at 320 px). A tap that opens it scrolls the page just
  enough to show the whole card.
- Pins on screens up to 820 px are 44 px round tap circles (dot 28 px), so two close pins never take each other's tap.
- Never put the preview under the index, in a separate column, or in a permanent panel, and never move it off the
  aerial to keep the photo clear. The client rejected that version (V23b side column) on 22 Dec 2026.
- The card must stay inside the map at every width (except the 48 px allowance above on small phones). Measured for
  all eight places at 320 to 3840 px wide, by mouse and by touch (QA.md).

### Touch targets (V24)
On touch screens (`pointer: coarse`) every tap target is at least 44 × 44 px. Links inside a sentence grow their tap
area with padding and an equal negative margin, so the text does not move. A mouse keeps the original sizes. Form
inputs stay at 20 px type (never under 16 px, so phones do not zoom in).

### Interactions that stay
- Compare slider: drag anywhere with a mouse, drag from the handle with a finger, tap to move, keys, the Kokoon / Side by side / Elegant Cocoon switch. Frame tilts towards the mouse and lies flat while dragging.
- Underline that slides between options (`useGlide`).
- Words of a paragraph brighten as it reaches reading height (`Reveal`).
- Story photo opens from 88% to full width as it scrolls in.
- Wellness lens: a circle shows the floor's second room under the mouse.

### Never again
Cursor badges (OPEN, DRAG, ZOOM, Point, Look, Open 3D, Start), the V22 text labels floating on the map (not the approved photo preview), big zoom buttons over a photo,
repeated thumbnail strips, decorative arrows, spec dashboards, stat grids, black text columns beside photos,
repeated fade-ups on every block, subtitles that explain a heading.

## Verified figures

| Figure | Value | Source | Checked |
| --- | --- | --- | --- |
| Kokoon size | 158.4 m² (building 108.2, decking 50, Jacuzzi and ice bath 6), one level | K-Club floor plan `photos/kokoon-plan.webp` | 22 Dec 2026 |
| Elegant Cocoon size | 161 m² (ground floor 70, first floor 91), two levels | K-Club floor plan `photos/elegant-plan.webp` | 22 Dec 2026 |
| Elegant Cocoon on K-Club's sales page | 165 m² | cocoon.kclububud.com | Conflicts with the plan. The site shows 161 until the client says otherwise. |
| Units | Kokoon 8, Elegant Cocoon 11 (19 villas) | cocoon.kclububud.com | 22 Dec 2026 |
| Available | Kokoon 6 of 8, Elegant Cocoon 8 of 11 | Live from K-Club, fallback in `property.ts` | 22 Dec 2026 |
| Launch to delivery price | Kokoon €349,000 to €389,000, Elegant Cocoon €369,000 to €419,000 | cocoon.kclububud.com | 17 Dec 2026 |
| Today's price | Kokoon €368,155, Elegant Cocoon €392,944 | Live from K-Club | 22 Dec 2026 |
| Projected return | 15% to 16% a year on the purchase price, not guaranteed | K-Club | 22 Dec 2026 |
| Resort | 3.4 hectares | K-Club | |

All figures come from `landing/src/property.ts` or the live K-Club feed. Do not type a figure into a component.
