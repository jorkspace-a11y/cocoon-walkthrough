// The opening aerial, written into index.html at build time so it paints before any script runs.
// CinemaHero later moves this same element into the hero, so the picture is never loaded or decoded twice.
import type { Cinema } from './property.ts'

export const STILL_ID = 'hero-still'
export const SLIM_QUERY = '(max-aspect-ratio: 9/16)' // screens at least as upright as the phone slice

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export const stillSet = (c: Cinema, slim: boolean, type: 'avif' | 'webp') =>
  (slim ? c.still.phone : c.still.widths)
    .map((w) => `${c.still.base}${slim ? '-m' : ''}-${w}.${type}?v=${c.version} ${w}w`)
    .join(', ')

export function stillMarkup(c: Cinema) {
  const src = (slim: boolean, type: 'avif' | 'webp') => `srcset="${esc(stillSet(c, slim, type))}" sizes="100vw"`
  return [
    `<picture id="${STILL_ID}">`,
    `<source media="${SLIM_QUERY}" type="image/avif" ${src(true, 'avif')}>`,
    `<source media="${SLIM_QUERY}" type="image/webp" ${src(true, 'webp')}>`,
    `<source type="image/avif" ${src(false, 'avif')}>`,
    `<img class="ch-still" ${src(false, 'webp')} src="${esc(`${c.still.base}-1920.webp?v=${c.version}`)}" alt="${esc(c.still.alt)}" fetchpriority="high" decoding="async">`,
    `</picture>`,
  ].join('')
}

// Where the left edge of the still goes so it lines up with the first film frame on the canvas (16:9, panned to focus).
// The same sum runs inline in the page before the app loads, and again in CinemaHero on every resize.
export function stillLeft(w: number, h: number, focus: number, slim: boolean) {
  const dw = w / h > 16 / 9 ? w : (h * 16) / 9
  const x = Math.min(0, Math.max(w - dw, w / 2 - dw * focus))
  // The phone slice is a 9:16 cut of the frame (81/256 of its width), centred on the same focus.
  return slim ? x + dw * (focus - 81 / 512) : x
}
