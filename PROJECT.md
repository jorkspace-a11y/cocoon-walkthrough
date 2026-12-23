# PROJECT.md

The Cocoon sales site: two villa types (Kokoon and Elegant Cocoon) in the K-Club Ubud extension, Bali, next to the
wellness. Built for Kibarer Property by the Meta Pacific agency.

| | |
| --- | --- |
| Live | https://k-club-cocoon.pages.dev/ (Cloudflare, built from `main`'s `landing/`) and the GitHub Pages copy of `index.html` |
| Newest preview | https://jorkspace-a11y.github.io/cocoon-walkthrough/preview.html?v=27 (V27, waiting for the client's approval) |
| Older previews | `preview-v26.html`, `preview-v25.html`, `preview-v24.html`, `preview-v22.html`, `preview-v21.html` on `main` |
| Source | `landing/` (Vite 8, React 19, Tailwind 4, motion/react, TypeScript) |
| Working branch | `v27` (live source is `v26`; rollback `v23` / `main` `ea36fa3`) |

## Versions

| Version | Date | What changed | State |
| --- | --- | --- | --- |
| V23c | 22 Dec 2026 | Original sections restored, V22 technical gains kept | Was live 22 to 23 Dec |
| V24 | 23 Dec | Phones and tablets: master plan card fitted to the map, 44 px touch targets | Included in V26 |
| V25 | 23 Dec | Hero: the client's top-down film (720p, no upscale by the client's choice) | Included in V26 |
| V26 | 23 Dec | Hero: one native video in the Scroll Expansion Hero frame | Live (`main` `59810f8`) |
| V27 | 23 Dec | Hero only: the original logo centred over the film in the Wellness frame, Wellness expansion, Explore more | Preview |

## Where to read next

AGENTS.md (rules, branches, how to publish), DESIGN_SYSTEM.md (protected design), COMPONENTS.md (files and 21st.dev
references), CHANGELOG.md (every change with its reason), QA.md (checks), QA_REPORT.md (latest results).

## Open items

- V27 goes live only on the client's go (merge `v27` into `main`, steps in AGENTS.md).
- Elegant Cocoon size: 161 m² (floor plan) or 165 m² (K-Club sales page), waiting on the client.
- The hero film is 720p: soft on screens 1920 px and wider. A sharper master would fix it; no upscale without asking.
