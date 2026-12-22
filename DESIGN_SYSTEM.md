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
1. Hero: the top-down aerial of the Cocoon villas, then the camera journey through the Kokoon film as you scroll.
   Title exactly "Introducing" / "THE COCOON" / "by KClub Ubud". Menu, WhatsApp, Request details stay.
2. The K-Club story: full-width aerial photo, title and text set into it, small place labels (K-Club Ubud, Morning yoga, Mekar Jungle Spa), link "Walk the grounds".
3. Resort master plan: the aerial photo with numbered pins, the index 01 to 08 with Planned tags, a preview of the chosen place.
4. The wellness next door: Level 1 to 4, one photo per floor with a second room under the lens, three figures.
5. Compare the villas: the split photo (Kokoon left, Elegant Cocoon right) with the tilt, the Today price chart, availability squares, figures, Ask about, Floor plan, Film.
6. Virtual tour: Kokoon and Elegant Cocoon tabs, the viewin360 tour behind a Start cover, "Open the tour full screen".
7. Walk through Elegant Cocoon in 3D: link to `./model/`, sunset photo with tilt.
8. Villa ownership: 01 Owner stays, 02 Rental income, 03 Financing, photo on the right, Request the ownership documents, See the investment scheme.
9. Investment scheme: the simulator (price path, down payment, return, resale, compare).
10. Questions: numbered accordion.
11. Investment enquiries: serif inputs, villa, currency, timeline, WhatsApp.
12. Footer.

### Interactions that stay
- Compare slider: drag anywhere with a mouse, drag from the handle with a finger, tap to move, keys, the Kokoon / Side by side / Elegant Cocoon switch. Frame tilts towards the mouse and lies flat while dragging.
- Underline that slides between options (`useGlide`).
- Words of a paragraph brighten as it reaches reading height (`Reveal`).
- Story photo opens from 88% to full width as it scrolls in.
- Wellness lens: a circle shows the floor's second room under the mouse.

### Never again
Cursor badges (OPEN, DRAG, ZOOM, Point, Look, Open 3D, Start), floating map labels, big zoom buttons over a photo,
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
