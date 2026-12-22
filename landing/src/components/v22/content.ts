// Words and pictures of the V22 sections, kept apart from the layout so they can be checked in one place.
// Every figure here comes from a K-Club document named beside it. Each photo is used once on the page.

export type Photo = { src: string; srcSet?: string; w: number; h: number; alt: string }

// K-Club Ubud today: photographs of places that exist.
export const story: (Photo & { id: string; label: string })[] = [
  { id: 'resort', label: 'The resort', src: './assets/project/resort.webp', w: 1440, h: 1080, alt: 'K-Club Ubud from the air, its villas among rice fields and forest' },
  { id: 'yoga', label: 'Yoga shala', src: './assets/project/yoga.webp', w: 1920, h: 1080, alt: 'Two guests on yoga mats in the bamboo shala, the jungle behind its round windows' },
  { id: 'spa', label: 'Mekar Jungle Spa', src: './assets/project/spa-guests.webp', w: 1920, h: 930, alt: 'Two guests on massage beds under the bamboo roof of the jungle spa' },
  { id: 'villas', label: 'The villas', src: './assets/project/villas.webp', w: 1040, h: 694, alt: 'A K-Club villa and its pool, lit at night' },
]

// The master plan. x and y: the place on the plan, in % of its width and height. planned: not built yet.
export type Place = { name: string; x: number; y: number; planned: boolean; text: string; photo?: Photo }
export const places: Place[] = [
  { name: 'Cocoon villas', x: 92, y: 20, planned: true, text: 'K-Club plans to build the villas along the edge of the forest.' },
  { name: 'The wellness', x: 70, y: 47, planned: true, text: 'The plans show a pool deck below three floors of dining and treatment rooms.' },
  { name: 'Villa area', x: 56, y: 20, planned: false, text: 'The original villas sit between the rice fields and the forest.' },
  { name: 'Kraton', x: 81, y: 22, planned: false, text: 'Kraton sits beside the proposed Cocoon plots.', photo: { src: './assets/project/kraton.webp', w: 1050, h: 700, alt: 'Kraton, an open dining room under a bamboo roof' } },
  { name: 'Akar Restaurant', x: 65, y: 38, planned: false, text: 'The dining room overlooks the forest.', photo: { src: './assets/project/akar.webp', w: 1050, h: 700, alt: 'Akar Restaurant at night, tables under a woven dome' } },
  { name: 'Mekar Jungle Spa', x: 73, y: 66, planned: false, text: 'A footpath leads into the trees to the treatment rooms.', photo: { src: './assets/project/mekar.webp', w: 1050, h: 788, alt: 'A flower bath in a treatment room of Mekar Jungle Spa, open to the trees' } },
  { name: 'Kanva Luxury Lodge', x: 47, y: 75, planned: false, text: 'Tented lodges stand among the trees.', photo: { src: './assets/project/kanva.webp', w: 1050, h: 698, alt: 'A Kanva lodge with its pool deck above the jungle' } },
  { name: 'Invisible Villa', x: 8, y: 90, planned: false, text: 'Mirrored walls reflect the foliage around the villa.', photo: { src: './assets/project/invisible.webp', w: 1050, h: 784, alt: 'The Invisible Villa at night, glass walls among the trees' } },
]

// The wellness, floor by floor, from K-Club's plans. Two pictures per floor: the second shows through the lens.
export const floors = [
  { name: 'Pool deck and thermal circuit', text: 'Saunas, steam rooms and cold plunge pools beside the lounge on the ground floor.', a: '1b', b: '1a' },
  { name: 'Dining and nutrition', text: 'A dining room and juice bar, with private consultation rooms.', a: '2a', b: '2b' },
  { name: 'Performance and recovery', text: 'Massage rooms, a cryotherapy cabin and a hyperbaric chamber.', a: '3b', b: '3a' },
  { name: 'Diagnostics and aesthetics', text: 'Thermal mapping, light therapy, dry flotation and facial treatments.', a: '4a', b: '4b' },
]

// Areas read from K-Club's floor plans (photos/kokoon-plan.webp and photos/elegant-plan.webp).
// K-Club's sales page lists Elegant Cocoon at 165 m²; its floor plan says 161 m². The plan is used here.
export type Area = [label: string, value: number]
export type VillaInfo = {
  name: 'Kokoon' | 'Elegant Cocoon'
  total: number
  levels: number
  areas: Area[]
  rooms: { name: string; photo?: Photo; film?: string; plan?: boolean }[]
  plan: Photo
}
const inside = (villa: string, room: string, alt: string): Photo => ({ src: `./photos/inside-${villa}-${room}.webp`, w: 1440, h: 810, alt })
export const villas: VillaInfo[] = [
  {
    name: 'Kokoon',
    total: 158.4,
    levels: 1,
    areas: [['Building', 108.2], ['Decking', 50], ['Jacuzzi and ice bath', 6]],
    plan: { src: './photos/kokoon-plan.webp', w: 783, h: 659, alt: 'Floor plan of the Kokoon: bedroom, bathroom, lounge, kitchen and the deck with Jacuzzi and ice bath, on one level' },
    rooms: [
      { name: 'Outside', photo: { src: './photos/compare/kokoon-1200.webp', srcSet: './photos/compare/kokoon-1200.webp 1200w, ./photos/compare/kokoon-2000.webp 2000w, ./photos/compare/kokoon-3000.webp 3000w', w: 1200, h: 900, alt: 'Two Kokoon villas with plunge pools on the deck, jungle hills behind at sunset' } },
      { name: 'Terrace', photo: inside('kokoon', 'terrace', 'The Kokoon terrace, its plunge pools and the jungle beyond the glass') },
      { name: 'Living', photo: inside('kokoon', 'lounge', 'The Kokoon lounge and dining table, glass walls open to the trees') },
      { name: 'Bedroom', photo: inside('kokoon', 'bedroom', 'The Kokoon bedroom, its wardrobe and the doors to the terrace') },
      { name: 'Bathroom', photo: inside('kokoon', 'bathroom', 'The Kokoon bathroom, marble walls, a stone basin and a planted courtyard') },
      { name: 'Study', photo: inside('kokoon', 'study', 'A desk in the Kokoon study, between wooden doors') },
      { name: 'Pool', photo: inside('kokoon', 'pool', 'The Kokoon plunge pool on the deck, the jungle behind the railing') },
      { name: 'Plan', plan: true },
    ],
  },
  {
    name: 'Elegant Cocoon',
    total: 161,
    levels: 2,
    areas: [['Ground floor', 70], ['First floor', 91]],
    plan: { src: './photos/elegant-plan.webp', w: 797, h: 694, alt: 'Floor plans of the Elegant Cocoon: lounge and kitchen on the ground floor, bedroom and bathroom on the first floor' },
    rooms: [
      { name: 'Outside', photo: { src: './photos/compare/elegant-1200.webp', srcSet: './photos/compare/elegant-1200.webp 1200w, ./photos/compare/elegant-2000.webp 2000w, ./photos/compare/elegant-3000.webp 3000w', w: 1200, h: 900, alt: 'Elegant Cocoon at dusk, two floors of glass under a shingled dome, palms around the deck' } },
      { name: 'Night', photo: inside('elegant', 'exterior', 'Elegant Cocoon lit at night among the palms') },
      { name: 'Living', photo: inside('elegant', 'lounge', 'The Elegant Cocoon lounge, the stairs rising to the bedroom') },
      { name: 'Bedroom', photo: inside('elegant', 'bedroom', 'The Elegant Cocoon bedroom on the first floor') },
      { name: 'Bathroom', photo: inside('elegant', 'bathroom', 'The Elegant Cocoon bathroom, two stone basins and a window onto the garden') },
      { name: 'Balcony', photo: { src: './assets/stills/view.webp', w: 1280, h: 960, alt: 'The jungle seen from the Elegant Cocoon balcony' } },
      { name: 'Film', film: './films/elegant-cocoon.mp4' },
      { name: 'Plan', plan: true },
    ],
  },
]

// Ownership: the buyer's questions, answered with what K-Club has published. Nothing here is a promise.
export const ownership = [
  {
    q: 'How often can I stay in my villa?',
    a: 'Under the proposed programme, owners reserve an agreed period each year for their own stays. Ask K-Club for the number of nights and how far ahead you book them.',
    photo: { src: './assets/project/cocoon.webp', w: 850, h: 638, alt: 'A round day bed and a lounge chair in a Cocoon villa, the garden through the glass' },
  },
  {
    q: 'Who looks after the villa?',
    a: 'K-Club would handle bookings, guest services and upkeep while the villa is in the rental programme.',
    photo: { src: './assets/project/kokoon.webp', w: 1600, h: 900, alt: 'Two Kokoon villas lit at night on the slope above the jungle' },
  },
  {
    q: 'What rental income can I expect?',
    a: 'K-Club projects a 15% to 16% annual return, assuming wellness guests pay premium nightly rates. Returns are not guaranteed. Ask for the occupancy model, the fees, the maintenance costs and what your own stays do to rental income.',
    figure: ['15 to 16%', 'a year, projected by K-Club'],
    link: ['Work through the numbers', '#investment-schema'],
  },
  {
    q: 'Can I finance the purchase?',
    a: 'K-Club lists private financing for both villas. Confirm the payment schedule, the currency, who is eligible and the owner-use terms in writing.',
    photo: { src: './assets/stills/elegant-sunset-1400.webp', srcSet: './assets/stills/elegant-sunset-1400.webp 1400w, ./assets/stills/elegant-sunset-2400.webp 2400w', w: 1400, h: 784, alt: 'Elegant Cocoon at sunset in a clearing, lit paths through the garden' },
  },
  {
    q: 'How do I get the documents?',
    a: 'Send the form below and K-Club Ubud sends the ownership documents by WhatsApp. You can also message Kibarer Property on WhatsApp first.',
    figure: ['+62 877 0015 1000', 'Kibarer Property on WhatsApp'],
    link: ['Request the documents', '#reserve'],
  },
] as { q: string; a: string; photo?: Photo; figure?: [string, string]; link?: [string, string] }[]
