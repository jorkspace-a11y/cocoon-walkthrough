// The opening aerial, written into index.html at build time so it paints before any script runs.
// CinemaHero later moves this same element into the hero, so the picture is never loaded or decoded twice.
import type { Cinema } from './property.ts'

export const STILL_ID = 'hero-still'
export const SLIM_QUERY = '(max-aspect-ratio: 9/16)' // screens at least as upright as a 9:16 frame

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export const stillSet = (c: Cinema, slim: boolean, type: 'avif' | 'webp') =>
  (slim ? c.still.phone : c.still.widths)
    .map((w) => `${c.still.base}${slim ? '-m' : ''}-${w}.${type}?v=${c.version} ${w}w`)
    .join(', ')

export function stillMarkup(c: Cinema) {
  const src = (slim: boolean, type: 'avif' | 'webp') => `srcset="${esc(stillSet(c, slim, type))}" sizes="100vw"`
  const plain = c.still.widths.includes(1920) ? 1920 : c.still.widths[c.still.widths.length - 1]
  return [
    `<picture id="${STILL_ID}">`,
    ...(c.still.phone.length
      ? [`<source media="${SLIM_QUERY}" type="image/avif" ${src(true, 'avif')}>`, `<source media="${SLIM_QUERY}" type="image/webp" ${src(true, 'webp')}>`]
      : []),
    `<source type="image/avif" ${src(false, 'avif')}>`,
    `<img class="ch-still" ${src(false, 'webp')} src="${esc(`${c.still.base}-${plain}.webp?v=${c.version}`)}" alt="${esc(c.still.alt)}" fetchpriority="high" decoding="async">`,
    `</picture>`,
  ].join('')
}

// Where the film's first frame (and the still on top of it) is drawn on a w x h screen, as [left, top] in pixels.
// The frame covers the screen. Along its long side it is panned to focus; across, it is centred.
// The same sum runs inline in the page before the app loads (so it can use nothing from outside), again in
// CinemaHero on every resize, and for every frame of the film.
export function stillPlace(w: number, h: number, aspect: number, focus: number, slim: boolean) {
  const wide = w / h > aspect
  const dw = wide ? w : h * aspect
  const dh = wide ? w / aspect : h
  const up = aspect < 1
  let x = wide ? 0 : up ? (w - dw) / 2 : Math.min(0, Math.max(w - dw, w / 2 - dw * focus))
  const y = !wide ? 0 : up ? Math.min(0, Math.max(h - dh, h / 2 - dh * focus)) : (h - dh) / 2
  // 16:9 frames: the phone still is a 9:16 cut of the frame (81/256 of its width), centred on the same focus.
  if (slim && !up) x += dw * (focus - 81 / 512)
  return [x, y]
}
