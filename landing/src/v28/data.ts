// V28 (29 Dec 2026): the content of the new page. Photos are in /assets/v28 (full size) and /assets/v28/t (thumbnails).
// V29 media (films and photos added on 29 Dec 2026) are named 'v29/<file>' and sit in /assets/v29 and /assets/v29/t.
// A film is an .mp4 with a poster of the same name (.webp); its entry carries its length in seconds.
// Never put the two refused sunset renders here (Kokoon on its stone wall, Elegant at dusk): see AGENTS.md.
const at = (name: string, t = '') => name.includes('/') ? `./assets/${name.replace('/', `/${t}`)}` : `./assets/v28/${t}${name}`
export const pic = (name: string) => `${at(name)}.webp`
export const thumb = (name: string) => `${at(name, 't/')}.webp`
export const film = (name: string) => `${at(name)}.mp4`

// The places of the resort, in the order of the list beside the story. Pin positions are percent of map.webp.
// No pin for K-Club Ubud (the whole resort) or the yoga shala (not drawn on the plan).
// A photo is [file, description]; a film is [file, description, seconds].
export type Media = [string, string] | [string, string, number]
export type Place = { name: string; line: string; photos: Media[]; pin?: [number, number]; villas?: boolean }
export const places: Place[] = [
  { name: 'K-Club Ubud', line: 'The resort among the rice fields and the forest of Ubud.', photos: [['resort', 'K-Club Ubud from the air, villas between the rice fields and the forest'], ['v29/v-kc', 'Film: a pool villa of K-Club Ubud from straight above, then a guest in a pool among the trees', 5.4], ['kclub', 'K-Club Ubud above terraced rice fields in the morning mist'], ['aerialA', 'The villas of K-Club Ubud between rice fields, straight from above'], ['breakfast', 'A guest with a floating breakfast tray in a villa pool']] },
  { name: 'Cocoon villas', line: 'K-Club plans to build the villas along the edge of the forest.', photos: [['v29/v-kokoon', 'Film rendering: the Kokoon, one level, seen from above the trees', 2.2], ['v29/v-elegant', 'Film rendering: the Elegant Cocoon, two levels, in the garden by day', 2.3]], pin: [92, 20], villas: true },
  { name: 'The wellness', line: 'The plans show the pools, the sauna and the treatment rooms.', photos: [['v29/v-well', 'Film rendering of the wellness: the pools from above, the pool steps, the sauna', 6], ['v29/w-deck', 'Rendering of the wellness pool deck from above, loungers and umbrellas'], ['v29/w-infra', 'Rendering of the infrared sauna of the wellness'], ['v29/w-jacuzzi', 'Rendering of the wellness jacuzzi seen from above'], ['v29/w-sauna', 'Rendering of the timber sauna of the wellness']], pin: [70, 47] },
  { name: 'Akar Restaurant', line: 'The dining room overlooks the forest.', photos: [['akar', 'Akar Restaurant under its thatched roof'], ['diner', 'A candlelit dinner set under the bamboo arches at night']], pin: [65, 38] },
  { name: 'Mekar Jungle Spa', line: 'A footpath leads into the trees to the treatment rooms.', photos: [['mekar', 'Mekar Jungle Spa among the trees'], ['spa', 'Two guests on massage beds under the bamboo roof of the spa'], ['orspa', 'A therapist giving a massage at Mekar Jungle Spa']], pin: [73, 66] },
  { name: 'Kraton', line: 'Kraton sits beside the proposed Cocoon plots.', photos: [['kraton', 'Tables under the high thatched roof of Kraton'], ['v29/v-kabana', 'Film: seafood over the flames in the Kabana kitchen, then the lobster board', 5.3], ['v29/kb-fish', 'Seared fish under pea shoots, close up'], ['v29/kb-pasta', 'A bowl of seafood pasta seen from above'], ['v29/kb-board', 'A board of grilled lobster, prawns and scallops']], pin: [81, 22] },
  { name: 'Kanva Luxury Lodge', line: 'Tented lodges stand among the trees.', photos: [['kanva', 'Kanva Luxury Lodge tent among the trees'], ['kanva2', 'Kanva lodges among the treetops, seen from above']], pin: [47, 75] },
  { name: 'Invisible Villa', line: 'Mirrored walls reflect the foliage around the villa.', photos: [['invisible', 'The Invisible Villa, its mirrored walls among the trees'], ['v29/v-inv', 'Film: the glass-roofed lounge of the Invisible Villa by day', 5], ['v29/iv-bath', 'A bath scattered with petals by the glass wall, palm trees outside'], ['v29/iv-bed', 'The bedroom of the Invisible Villa, glass walls onto the trees']], pin: [8, 90] },
  { name: 'Villa area', line: 'The original villas sit between the rice fields and the forest.', photos: [['villas', 'The villa area of K-Club Ubud'], ['villa2', 'A pool villa at K-Club Ubud under its thatched roof'], ['villa3', 'The deck and pool of a villa among tropical plants'], ['villa4', 'A villa pool lined with palm trees']], pin: [56, 20] },
  { name: 'Yoga shala', line: 'Morning classes under the bamboo roof.', photos: [['v29/v-yoga', 'Film: the bamboo arches of the yoga shala, a class on the timber floor', 5.2], ['yoga', 'Two guests on yoga mats in the bamboo shala']] },
]

// One photo of a villa. cam: where it was taken on the plan [x %, y %, direction in degrees, 0 = right, -90 = up].
// A photo without cam is a detail: the panel lists what is in it, numbered as on the photo [name, x %, y % of the photo].
// A film (seconds in `film`) plays in the photo column; the plan stays beside it.
export type Shot = { img: string; label: string; room: string; alt: string; cam?: [number, number, number]; area?: string; items?: [string, number, number][]; see?: number; pos?: string; film?: number }
export type Villa = { id: string; name: string; kick: string; facts: [string, string][]; plan: string; ar: string; rooms: string[]; flip: boolean; shots: Shot[] }

export const villas: Villa[] = [
  {
    id: 'kokoon', name: 'Kokoon', kick: 'Villa 01 · One level', facts: [['158.4', 'm² in all'], ['1', 'level'], ['1', 'bedroom'], ['8', 'villas']],
    plan: 'kplan', ar: '783 / 500', rooms: ['Villa', 'Film', 'Living', 'Foyer', 'Bedroom', 'Bathroom', 'Deck'], flip: false,
    shots: [
      { img: 'kokoon', label: 'Villa', room: 'Villa', alt: 'Kokoon seen from above, its two wings, the deck, a round ice bath and a square jacuzzi', cam: [50, 97, -90] },
      { img: 'v29/f-kokoon', label: 'Film', room: 'Film', alt: 'Film rendering of the Kokoon: the deck and jacuzzi, the living room, the foyer, the bedroom', film: 18 },
      { img: 'k-tour', label: 'Living', room: 'Living', alt: 'The Kokoon living room, a large sofa, the dining table behind it', cam: [73.4, 66, -90] },
      { img: 'k-a1', label: 'Pendant', room: 'Living', alt: 'A woven rattan pendant light', area: 'Living, dining and kitchen · 40.7 m²', items: [['Woven rattan pendant', 50, 44]], see: 2 },
      { img: 'v29/k-foyer', label: 'Foyer', room: 'Foyer', alt: 'The Kokoon foyer between the two wings, a timber lattice door, a woven pendant, a round rug and the bedroom door', cam: [55, 52, -145] },
      { img: 'k-bed', label: 'Bedroom', room: 'Bedroom', alt: 'The Kokoon bedroom, the bed against a timber wall, an armchair and an open wardrobe', cam: [28.7, 66, -90] },
      { img: 'k-b1', label: 'Armchair', room: 'Bedroom', alt: 'Hands around a stoneware cup of tea on a linen throw', area: 'Bedroom · 28.5 m²', items: [['Stoneware cup', 50, 43], ['Linen throw', 62, 86], ['Bouclé armchair', 22, 14]], see: 5 },
      { img: 'k-a2', label: 'Bathroom', room: 'Bathroom', alt: 'A carved stone basin and brass taps on a timber slat wall', area: 'Bathroom · 12.3 m²', items: [['Carved stone basin', 55, 62], ['Brass wall taps', 60, 24], ['Timber slat wall', 8, 28]] },
      { img: 'v29/k-shower', label: 'Shower', room: 'Bathroom', alt: 'A walk-in shower in lime plaster, a brass rain head and a lit niche', area: 'Bathroom · 12.3 m²', items: [['Brass rain shower', 64, 18], ['Lit wall niche', 58, 50], ['Brass hand shower', 56, 64]] },
      { img: 'k-b2', label: 'Jacuzzi', room: 'Deck', alt: 'The corner of the jacuzzi on the timber deck', area: 'Deck', items: [['Jacuzzi', 40, 78], ['Stone edge', 64, 42], ['Timber decking', 40, 12]], see: 0 },
      { img: 'k-end', label: 'Deck', room: 'Deck', alt: 'A couple on the curved deck of a Kokoon above the jungle', area: 'Deck', items: [['Curved timber balustrade', 80, 72], ['Sliding glass doors', 36, 24]], see: 0, pos: '62% 50%' },
    ],
  },
  {
    id: 'elegant', name: 'Elegant Cocoon', kick: 'Villa 02 · Two levels', facts: [['161', 'm² in all'], ['2', 'levels'], ['1', 'bedroom'], ['11', 'villas']],
    plan: 'eplan', ar: '797 / 541', rooms: ['Villa', 'Film', 'Lounge', 'Stairs', 'Bedroom', 'Bathroom'], flip: true,
    shots: [
      { img: 'elegant', label: 'Villa', room: 'Villa', alt: 'Elegant Cocoon in the garden, two floors of glass under a shingled dome', cam: [5, 88, -55] },
      { img: 'v29/f-elegant', label: 'Film', room: 'Film', alt: 'Film rendering of the Elegant Cocoon: the bedroom, the lounge and its rope stairs, the bathroom', film: 10 },
      { img: 'e-tour', label: 'Lounge', room: 'Lounge', alt: 'The Elegant Cocoon lounge, the stairs hung on ropes behind the sofa', cam: [11, 53, -8] },
      { img: 'e-a1', label: 'Stairs', room: 'Stairs', alt: 'Timber treads hung on ropes', area: 'Stairs to the bedroom · 5.8 m²', items: [['Timber treads hung on rope', 46, 60], ['Rope hangers', 53, 30], ['Timber handrail', 22, 36]], see: 2 },
      { img: 'e-bed', label: 'Bedroom', room: 'Bedroom', alt: 'The Elegant Cocoon bedroom, a carved timber panel behind the bed', cam: [72.4, 76, -90] },
      { img: 'e-b2', label: 'Wardrobe', room: 'Bedroom', alt: 'Cane webbing doors in a curved timber frame', area: 'Bedroom, first floor · 54.2 m²', items: [['Cane webbing doors', 66, 62], ['Curved timber frame', 24, 40]], see: 4 },
      { img: 'e-b1', label: 'Window', room: 'Bedroom', alt: 'A woman in a bathrobe at the window, sheer curtains', area: 'Bedroom, first floor · 54.2 m²', items: [['Sheer linen curtains', 78, 44], ['Full-height window', 70, 14]], see: 4, pos: '80% 50%' },
      { img: 'e-a2', label: 'Bathroom', room: 'Bathroom', alt: 'A freestanding stone bath by a window onto the trees', area: 'Bathroom, first floor · 20 m²', items: [['Freestanding stone bath', 30, 42], ['Timber side table', 92, 72], ['Window onto the trees', 30, 14]] },
    ],
  },
]

// The payment plan, from the sales team's financing brochure (17 Dec 2026): a down payment, the balance at 0% interest,
// a fixed €1,000 a month to the owner from opening, the rest of the net rental income paying off the balance.
// The brochure is in dollars; the client asked for euros (29 Dec 2026). Projected return range set by the client.
// marks: the months shown in the table under the curve (1, 2 and 6 months, 1, 2, 3 and 5 years), the same as on /invest/.
export const scheme = { monthly: 1000, down: [250_000, 300_000] as const, downStep: 5000, rate: [10, 18] as const, rateStep: 0.5, defaultRate: 15, months: 72, marks: [1, 2, 6, 12, 24, 36, 60] as const }
