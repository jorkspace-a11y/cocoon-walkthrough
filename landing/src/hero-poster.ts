// The hero's poster, written into index.html at build time so it paints before any script runs.
// The hero later moves this same element into its frame, so the picture is never loaded or decoded twice.
import type { HeroFilm } from './property.ts'

export const POSTER_ID = 'hero-still'
// Screens at least as wide as tall get the band of the film, upright screens the whole film.
// The poster, its preload and the video all choose with this one query.
export const WIDE = '(min-aspect-ratio: 1/1)'
// How far the frame is set in from the edges at the top of the page, as a share of the screen width (percent).
export const INSET = { wide: 2.5, narrow: 1.5 }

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

// Fixed over the screen until the hero moves it into its frame, set in from the edges like the frame at the top
// of the page. It stops 1px short of the right edge: Chrome does not time a picture that covers the whole screen
// as the main paint (LCP), and would time the title's last letter instead, seconds later.
export function posterStyle() {
  const img = `body>#${POSTER_ID}>img`
  const clip = (w: number) => `inset(${w}vw calc(${w}vw - 1px) ${w}vw ${w}vw)`
  return `<style>html{scrollbar-gutter:stable}${img}{position:fixed;z-index:1;top:0;left:0;width:calc(100% - 1px);height:100vh;height:100svh;object-fit:cover;pointer-events:none;clip-path:${clip(INSET.wide)}}` +
    `@media (max-width:820px){${img}{clip-path:${clip(INSET.narrow)}}}:root[data-reduced-motion] ${img}{clip-path:none}</style>`
}
