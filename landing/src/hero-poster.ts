// The hero's poster, written into index.html at build time so it paints before any script runs.
// The hero later moves this same element into its frame, so the picture is never loaded or decoded twice.
import type { HeroFilm } from './property.ts'

export const POSTER_ID = 'hero-still'
// Screens at least as wide as tall get the band of the film, upright screens the whole film.
// The poster, its preload and the video all choose with this one query.
export const WIDE = '(min-aspect-ratio: 1/1)'
// The centred rectangle at the top of the page (V27, as the Wellness hero): set in by this share of the width
// (x) and of the height (y), in percent. Same numbers as --cx / --cy in scroll-expansion-hero.css.
export const CUT = [
  { query: '', x: 23, y: 13 },
  { query: '(max-width: 900px)', x: 13, y: 14 },
  { query: '(max-width: 700px)', x: 8, y: 14 },
]

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
export const avif = (webp: string) => webp.replace(/\.webp$/, '.avif')
export const versioned = (f: HeroFilm, src: string) => `${src}?v=${f.version}`

export function posterMarkup(f: HeroFilm) {
  const v = (src: string) => esc(versioned(f, src))
  return [
    `<picture id="${POSTER_ID}">`,
    `<source media="${WIDE}" type="image/avif" srcset="${v(avif(f.desktop.poster))}">`,
    `<source media="${WIDE}" type="image/webp" srcset="${v(f.desktop.poster)}">`,
    `<source type="image/avif" srcset="${v(avif(f.mobile.poster))}">`,
    `<img class="sx-poster" src="${v(f.mobile.poster)}" alt="${esc(f.alt)}" fetchpriority="high" decoding="async">`,
    `</picture>`,
  ].join('')
}

// Fixed over the screen until the hero moves it into its frame, cut to the centred rectangle like the frame at the top
// of the page. It stops 1px short of the right edge: Chrome does not time a picture that covers the whole screen
// as the main paint (LCP), and would time the title's last letter instead, seconds later.
export function posterStyle() {
  const img = `body>#${POSTER_ID}>img`
  // 1px wider on each side than the frame's cut: the frame (full width) is 1px wider than this picture, and Chrome
  // times a new main paint when the moved picture shows even a few more pixels than the first one.
  const rule = (c: (typeof CUT)[number]) => `${img}{clip-path:inset(${c.y}% calc(${c.x}% - 1px))}`
  return `<style>html{scrollbar-gutter:stable}${img}{position:fixed;z-index:1;top:0;left:0;width:calc(100% - 1px);height:100vh;height:100svh;object-fit:cover;pointer-events:none}` +
    CUT.map((c) => (c.query ? `@media ${c.query}{${rule(c)}}` : rule(c))).join('') + `</style>`
}
