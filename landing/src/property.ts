// Everything that changes from one villa to the next lives in this file.
// Swap the values here and the frames in public/frames. No component needs editing.

import type { Stop } from './film'

export type Fact = { label: string; value: string }
export type Room = { name: string; photo: string; alt: string; portrait?: boolean }
// One type of villa for sale. Counts and prices are copied from the seller, so check them before each release.
// facts: big figure and its word, shown under the price. srcSet: sharper copies of photo for large screens.
// Sizes come from K-Club's floor plans (Kokoon 158.4 m², Elegant Cocoon 161 m²); areas are the plan's own breakdown in m².
export type Unit = { name: string; size: string; layout: string; total: number; sold: number; launch?: string; delivery?: string; photo?: string; srcSet?: string; alt?: string; plan?: string; film?: string; facts?: [string, string][]; areas?: [string, string][]; rooms?: RoomPhoto[] }
// One room of a villa as a still photo, shown against the same room of the other villa in the compare.
export type RoomPhoto = { name: string; src: string; srcSet?: string; alt: string }
// A 360 degree photo: one equirectangular image, twice as wide as it is tall.
export type View = { name: string; src: string }
export type Shot = { name: string; photo: string; alt: string }

type HeroPlace = { corner: 'center' | 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right'; x: number; y: number }
// Pictures saved at several widths: `${base}${width}.avif` and `.webp`.
type Widths = { base: string; widths: number[] }
export type HeroFilm = {
  version: string
  // desktop: screens wider than tall. mobile: upright screens. The poster is the film's own first frame (.webp,
  // with an .avif beside it), so the video takes over without a visible change.
  desktop: { src: string; poster: string }
  mobile: { src: string; poster: string }
  // Lighter copies of the same two films, for Data Saver and very slow connections.
  lite?: { desktop: string; mobile: string }
  alt: string // the poster's description
  // V27: the full-bleed picture behind the centred film (wide screens, upright screens), dimmed.
  backdrop?: { wide: Widths; tall: Widths }
  words: { intro: string; the: string; name: string; by: string; brand: string }
  place: { desktop: HeroPlace; mobile: HeroPlace }
  timing: { intro: number; title: number; signature: number; nav: number }
}
type Property = {
  brand: string
  villa: string
  url?: string
  title?: string
  description: string
  film: { dir: string; count: number }
  // The opening film, full screen. Without it, the page opens on the frame-by-frame film above.
  heroFilm?: HeroFilm
  shareImage?: string // picture for link previews (JPEG, 1200x630)
  hero: { line: string; cutout?: string }
  inside?: { frame: number; title: string }
  stops: Stop[]
  facts?: Fact[]
  rooms?: Room[]
  closing: { line: string; italic: string; glass?: string } // glass: picture shown behind reeded glass under the form
  booking: { whatsapp: string }
  // Google Analytics 4 measurement ID (G-...) and Meta Pixel ID. Leave empty and the page loads no tracking at all.
  analytics?: { ga4?: string; pixel?: string }
  sale?: { heading: string; italic: string; note?: string; units: Unit[] }
  views?: { villa: string; rooms: View[] }[]
  // Room-by-room 360 tours made by the team on viewin360 (Kuula), shown in the virtual tour instead of the single photos above.
  tours?: { villa: string; src: string }[]
  // Pictures round a ring the visitor stands inside, turned by scrolling and dragging.
  ring?: { heading: string; italic: string; shots: Shot[] }
  // Pictures stacked into fog, one scroll step each, with a rail that jumps between groups. Label names it in the menu.
  stack?: { label: string; heading: string; italic: string; shots: (Shot & { group: string })[] }
  // The financing offer page (financing.html). Euros. price is the list price range before the discount.
  financing?: { upfront: number; discount: number; price: [number, number]; years: number }
  contact: { address?: string; email?: string; instagram?: string }
}

// Facts from cocoon.kclububud.com, read 17 Dec 2026. Unit counts and prices change: check them there before each release.
export const property: Property = {
  brand: 'K-Club Ubud',
  villa: 'Cocoon',
  url: 'https://k-club-cocoon.pages.dev',
  title: 'Cocoon Villas for Sale at K-Club Ubud, Bali',
  description: '19 one-bedroom Cocoon villas for sale inside K-Club Ubud, an open resort in Bali. Compare the two villas, see today\'s price and tour one in 3D.',

  // Kokoon walkthrough from the K-Club shared folder, every second frame, upscaled to 4K and cut at 2560 wide.
  film: { dir: './aerial/hd', count: 312 },
  // HERO FILM. V26 (23 Dec), centred in V27: the top-down film supplied for the hero (Higgsfield, one take, 720 x 1280, 24 fps),
  // played as one native video at its own 720p (no upscale, by choice). Wider screens get a 720 x 540 band of it that
  // follows the framing of V25 (landing/scripts/hero-film.py); upright screens the whole picture. The last second dissolves
  // back into the first frame, so the loop has no jump.
  heroFilm: {
    version: '26',
    desktop: { src: './films/loop/band-720.mp4', poster: './films/loop/band-poster-720.webp' },
    mobile: { src: './films/loop/film-720.mp4', poster: './films/loop/poster-720.webp' },
    lite: { desktop: './films/loop/band-480.mp4', mobile: './films/loop/film-480.mp4' },
    alt: 'Cocoon villas at K-Club Ubud from straight above, between the paths and the jungle',
    // V27: the 4K top-down aerial of the villas (first frame of the Kokoon film, the V20 to V24 opening still),
    // natural colour, behind the centred film.
    backdrop: { wide: { base: './films/aerial/top-', widths: [1280, 1920, 2560, 3840] }, tall: { base: './films/aerial/top-m-', widths: [810, 1215] } },
    words: { intro: 'Introducing', the: 'THE', name: 'COCOON', by: 'by', brand: 'KClub Ubud' },
    // Where the words sit: V27 centres them over the film, as the Wellness hero (x, y only matter for a corner).
    place: { desktop: { corner: 'center', x: 0, y: 0 }, mobile: { corner: 'center', x: 0, y: 0 } },
    // Seconds after the poster shows: each part of the words, then the menu.
    timing: { intro: 1.4, title: 2.0, signature: 3.3, nav: 3.8 },
  },
  shareImage: './photos/cover/share.jpg',

  hero: { line: 'at K-Club Ubud.' },
  inside: { frame: 97, title: 'Step inside' },

  stops: [
    { frame: 73, name: 'Terrace', focus: 0.65, fact: 'Terrace above the jungle' },
    { frame: 124, name: 'Lounge', focus: 0.5, fact: 'Dining and kitchen' },
    { frame: 151, name: 'Study', side: 'right', focus: 0.45 },
    { frame: 187, name: 'Bedroom', side: 'right', focus: 0.35, fact: 'One bedroom' },
    { frame: 235, name: 'Bathroom', focus: 0.6 },
    { frame: 300, name: 'Plunge pool', side: 'right', focus: 0.4 },
  ],

  facts: [
    { label: 'Villas in the estate', value: 'Nineteen' },
    { label: 'Resort grounds', value: '3.4 hectares' },
    { label: 'Management', value: 'Full' },
  ],

  closing: { line: 'Investment', italic: 'enquiries', glass: './aerial/hd/frame-0312.webp' },

  booking: {
    whatsapp: '6287700151000',
  },

  analytics: { ga4: '', pixel: '' },

  sale: {
    heading: 'Compare',
    italic: 'the villas',
    note: 'Prices rise each day between launch and delivery. Ask for today\'s price. Prices and availability from cocoon.kclububud.com, 17 December 2026.',
    units: [
      { name: 'Kokoon', size: '158.4 m²', layout: 'One bedroom, one level', total: 8, sold: 2, launch: '€349,000', delivery: '€389,000', photo: './photos/compare/kokoon-1200.webp', srcSet: './photos/compare/kokoon-1200.webp 1200w, ./photos/compare/kokoon-2000.webp 2000w, ./photos/compare/kokoon-3000.webp 3000w', alt: 'Two Kokoon villas with plunge pools on the deck, jungle hills behind at sunset', plan: './photos/kokoon-plan.webp', facts: [['158.4', 'm²'], ['1', 'level'], ['1', 'bedroom']], areas: [['Building', '108.2'], ['Decking', '50'], ['Jacuzzi and ice bath', '6']],
        rooms: [
          { name: 'Living', src: './photos/inside-kokoon-lounge.webp', alt: 'The Kokoon lounge and dining table, glass walls open to the trees' },
          { name: 'Bedroom', src: './photos/inside-kokoon-bedroom.webp', alt: 'The Kokoon bedroom, its wardrobe and the doors to the terrace' },
          { name: 'Bathroom', src: './photos/inside-kokoon-bathroom.webp', alt: 'The Kokoon bathroom, marble walls, a stone basin and a planted courtyard' },
        ] },
      { name: 'Elegant Cocoon', size: '161 m²', layout: 'One bedroom, two levels', total: 11, sold: 3, launch: '€369,000', delivery: '€419,000', photo: './photos/compare/elegant-1200.webp', srcSet: './photos/compare/elegant-1200.webp 1200w, ./photos/compare/elegant-2000.webp 2000w, ./photos/compare/elegant-3000.webp 3000w', alt: 'Elegant Cocoon at dusk, two floors of glass under a shingled dome, palms around the deck', plan: './photos/elegant-plan.webp', film: './films/elegant-cocoon.mp4', facts: [['161', 'm²'], ['2', 'levels'], ['1', 'bedroom']], areas: [['Ground floor', '70'], ['First floor', '91']],
        rooms: [
          { name: 'Living', src: './photos/inside-elegant-lounge.webp', srcSet: './photos/inside-elegant-lounge.webp 1440w, ./photos/full/inside-elegant-lounge.webp 3840w', alt: 'The Elegant Cocoon lounge, the stairs rising to the bedroom' },
          { name: 'Bedroom', src: './photos/inside-elegant-bedroom.webp', srcSet: './photos/inside-elegant-bedroom.webp 1440w, ./photos/full/inside-elegant-bedroom.webp 3840w', alt: 'The Elegant Cocoon bedroom on the first floor' },
          { name: 'Bathroom', src: './photos/inside-elegant-bathroom.webp', srcSet: './photos/inside-elegant-bathroom.webp 1440w, ./photos/full/inside-elegant-bathroom.webp 3840w', alt: 'The Elegant Cocoon bathroom, two stone basins and a window onto the garden' },
        ] },
    ],
  },

  // 360 degree renders and the estate photos below come from K-Club's shared folder, same as the film.
  views: [
    {
      villa: 'Kokoon',
      rooms: ['Garden', 'Terrace', 'Lounge', 'Study', 'Bedroom', 'Bathroom'].map((name) => ({ name, src: `./photos/full/kokoon-${name.toLowerCase()}.webp` })),
    },
    {
      villa: 'Elegant Cocoon',
      rooms: ['Garden', 'Bedroom', 'Lounge', 'Bathroom'].map((name) => ({ name, src: `./photos/full/elegant-${name.toLowerCase()}.webp` })),
    },
  ],

  tours: [
    { villa: 'Kokoon', src: 'https://chris75.viewin360.co/share/collection/7d87x?logo=-1&info=0&fs=0&vr=0&sd=1&gyro=0&theme=000000ff&thumbs=0&inst=0&keys=0' },
    { villa: 'Elegant Cocoon', src: 'https://chris75.viewin360.co/share/collection/7d876?logo=-1&info=0&fs=0&vr=0&sd=1&gyro=0&theme=000000ff&thumbs=0&inst=0&keys=0' },
  ],

  ring: {
    heading: 'Inside',
    italic: 'the villas',
    shots: [
      ...['Terrace', 'Lounge', 'Study', 'Bedroom', 'Bathroom', 'Pool'].map((room) => ({
        name: `Kokoon, ${room.toLowerCase()}`,
        photo: `./photos/inside-kokoon-${room.toLowerCase()}.webp`,
        alt: `The ${room.toLowerCase()} of a Kokoon`,
      })),
      ...['Exterior', 'Bedroom', 'Lounge', 'Bathroom'].map((room) => ({
        name: `Elegant Cocoon, ${room.toLowerCase()}`,
        photo: `./photos/inside-elegant-${room.toLowerCase()}.webp`,
        alt: `The ${room.toLowerCase()} of an Elegant Cocoon`,
      })),
    ],
  },

  stack: {
    label: 'Estate',
    heading: 'The wellness,',
    italic: 'four floors',
    shots: [
      { group: 'The estate', name: 'The estate', photo: './photos/estate-map.webp', alt: 'Aerial view of K-Club Ubud between rice fields and jungle' },
      { group: 'The wellness', name: 'The wellness', photo: './photos/wellness.webp', alt: 'The wellness, four floors of terraces and pools in the jungle' },
      { group: 'Level 1', name: 'Level 1, changing room', photo: './photos/wellness-1a.webp', alt: 'Stone basins between lockers on the first level of the wellness' },
      { group: 'Level 1', name: 'Level 1, pool deck', photo: './photos/wellness-1b.webp', alt: 'Sun loungers and umbrellas beside the pools on level 1' },
      { group: 'Level 2', name: 'Level 2, bar', photo: './photos/wellness-2a.webp', alt: 'Bar and dining tables open to the jungle on level 2' },
      { group: 'Level 2', name: 'Level 2, dining', photo: './photos/wellness-2b.webp', alt: 'Dining tables under a woven ceiling on level 2' },
      { group: 'Level 3', name: 'Level 3, day beds', photo: './photos/wellness-3a.webp', alt: 'Day beds behind a curtain on an open terrace on level 3' },
      { group: 'Level 3', name: 'Level 3, treatment room', photo: './photos/wellness-3b.webp', alt: 'A massage bed in a curved treatment room on level 3' },
      { group: 'Level 4', name: 'Level 4, pool lounge', photo: './photos/wellness-4a.webp', alt: 'Lounge seating beside a rooftop pool on level 4' },
      { group: 'Level 4', name: 'Level 4, pool terrace', photo: './photos/wellness-4b.webp', alt: 'Covered terrace with a pool and jungle view on level 4' },
    ],
  },


  // From the sales team's financing brochure, 17 Dec 2026. Brochure says dollars, K-Club sells in euros: confirm the currency before publishing.
  financing: { upfront: 250000, discount: 40000, price: [369000, 399000], years: 5 },

  contact: {},
}
