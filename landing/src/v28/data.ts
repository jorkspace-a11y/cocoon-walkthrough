// V28 (29 Dec 2026): the content of the new page. Photos are in /assets/v28 (full size) and /assets/v28/t (thumbnails).
// Never put the two refused sunset renders here (Kokoon on its stone wall, Elegant at dusk): see AGENTS.md.
export const pic = (name: string) => `./assets/v28/${name}.webp`
export const thumb = (name: string) => `./assets/v28/t/${name}.webp`

// The places of the resort, in the order of the list beside the story. Pin positions are percent of map.webp.
// No pin for K-Club Ubud (the whole resort) or the yoga shala (not drawn on the plan).
export type Place = { name: string; line: string; photos: [string, string][]; pin?: [number, number]; villas?: boolean }
export const places: Place[] = [
  { name: 'K-Club Ubud', line: 'The resort among the rice fields and the forest of Ubud.', photos: [['resort', 'K-Club Ubud from the air, villas between the rice fields and the forest'], ['kclub', 'K-Club Ubud above terraced rice fields in the morning mist'], ['aerialA', 'The villas of K-Club Ubud between rice fields, straight from above'], ['breakfast', 'A guest with a floating breakfast tray in a villa pool']] },
  { name: 'Cocoon villas', line: 'K-Club plans to build the villas along the edge of the forest.', photos: [], pin: [92, 20], villas: true },
  { name: 'The wellness', line: 'The plans show a pool deck below three floors of dining and treatment rooms.', photos: [['wellness', 'The wellness building among the trees'], ['w1b', 'Pool deck of the wellness'], ['w2a', 'Dining room of the wellness open to the jungle'], ['w4b', 'Covered terrace with a pool on the top floor of the wellness']], pin: [70, 47] },
  { name: 'Akar Restaurant', line: 'The dining room overlooks the forest.', photos: [['akar', 'Akar Restaurant under its thatched roof'], ['diner', 'A candlelit dinner set under the bamboo arches at night']], pin: [65, 38] },
  { name: 'Mekar Jungle Spa', line: 'A footpath leads into the trees to the treatment rooms.', photos: [['mekar', 'Mekar Jungle Spa among the trees'], ['spa', 'Two guests on massage beds under the bamboo roof of the spa'], ['orspa', 'A therapist giving a massage at Mekar Jungle Spa']], pin: [73, 66] },
  { name: 'Kraton', line: 'Kraton sits beside the proposed Cocoon plots.', photos: [['kraton', 'Tables under the high thatched roof of Kraton']], pin: [81, 22] },
  { name: 'Kanva Luxury Lodge', line: 'Tented lodges stand among the trees.', photos: [['kanva', 'Kanva Luxury Lodge tent among the trees'], ['kanva2', 'Kanva lodges among the treetops, seen from above']], pin: [47, 75] },
  { name: 'Invisible Villa', line: 'Mirrored walls reflect the foliage around the villa.', photos: [['invisible', 'The Invisible Villa, its mirrored walls among the trees'], ['inv2', 'The Invisible Villa lit at night in the forest, seen from above'], ['invday', 'The glass walls of the Invisible Villa among palm trees by day'], ['invin', 'The lounge and bed inside the Invisible Villa, open to the trees']], pin: [8, 90] },
  { name: 'Villa area', line: 'The original villas sit between the rice fields and the forest.', photos: [['villas', 'The villa area of K-Club Ubud'], ['villa2', 'A pool villa at K-Club Ubud under its thatched roof'], ['villa3', 'The deck and pool of a villa among tropical plants'], ['villa4', 'A villa pool lined with palm trees']], pin: [56, 20] },
  { name: 'Yoga shala', line: 'Morning classes under the bamboo roof.', photos: [['yoga', 'Two guests on yoga mats in the bamboo shala']] },
]

// One photo of a villa. cam: where it was taken on the plan [x %, y %, direction in degrees, 0 = right, -90 = up].
// A photo without cam is a detail: the panel lists what is in it, numbered as on the photo [name, x %, y % of the photo].
export type Shot = { img: string; label: string; room: string; alt: string; cam?: [number, number, number]; area?: string; items?: [string, number, number][]; see?: number; pos?: string }
export type Villa = { id: string; name: string; kick: string; facts: [string, string][]; plan: string; ar: string; rooms: string[]; flip: boolean; shots: Shot[] }

export const villas: Villa[] = [
  {
    id: 'kokoon', name: 'Kokoon', kick: 'Villa 01 · One level', facts: [['158.4', 'm² in all'], ['1', 'level'], ['1', 'bedroom'], ['8', 'villas']],
    plan: 'kplan', ar: '783 / 500', rooms: ['Villa', 'Living', 'Bedroom', 'Bathroom', 'Deck'], flip: false,
    shots: [
      { img: 'kokoon', label: 'Villa', room: 'Villa', alt: 'Kokoon seen from above, its two wings, the deck, a round ice bath and a square jacuzzi', cam: [50, 97, -90] },
      { img: 'k-tour', label: 'Living', room: 'Living', alt: 'The Kokoon living room, a large sofa, the dining table behind it', cam: [73.4, 66, -90] },
      { img: 'k-a1', label: 'Pendant', room: 'Living', alt: 'A woven rattan pendant light', area: 'Living, dining and kitchen · 40.7 m²', items: [['Woven rattan pendant', 50, 44]], see: 1 },
      { img: 'k-bed', label: 'Bedroom', room: 'Bedroom', alt: 'The Kokoon bedroom, the bed against a timber wall, an armchair and an open wardrobe', cam: [28.7, 66, -90] },
      { img: 'k-b1', label: 'Armchair', room: 'Bedroom', alt: 'Hands around a stoneware cup of tea on a linen throw', area: 'Bedroom · 28.5 m²', items: [['Stoneware cup', 50, 43], ['Linen throw', 62, 86], ['Bouclé armchair', 22, 14]], see: 3 },
      { img: 'k-a2', label: 'Bathroom', room: 'Bathroom', alt: 'A carved stone basin and brass taps on a timber slat wall', area: 'Bathroom · 12.3 m²', items: [['Carved stone basin', 55, 62], ['Brass wall taps', 60, 24], ['Timber slat wall', 8, 28]] },
      { img: 'k-b2', label: 'Jacuzzi', room: 'Deck', alt: 'The corner of the jacuzzi on the timber deck', area: 'Deck', items: [['Jacuzzi', 40, 78], ['Stone edge', 64, 42], ['Timber decking', 40, 12]], see: 0 },
      { img: 'k-end', label: 'Deck', room: 'Deck', alt: 'A couple on the curved deck of a Kokoon above the jungle', area: 'Deck', items: [['Curved timber balustrade', 80, 72], ['Sliding glass doors', 36, 24]], see: 0, pos: '62% 50%' },
    ],
  },
  {
    id: 'elegant', name: 'Elegant Cocoon', kick: 'Villa 02 · Two levels', facts: [['161', 'm² in all'], ['2', 'levels'], ['1', 'bedroom'], ['11', 'villas']],
    plan: 'eplan', ar: '797 / 541', rooms: ['Villa', 'Lounge', 'Stairs', 'Bedroom', 'Bathroom'], flip: true,
    shots: [
      { img: 'elegant', label: 'Villa', room: 'Villa', alt: 'Elegant Cocoon in the garden, two floors of glass under a shingled dome', cam: [5, 88, -55] },
      { img: 'e-tour', label: 'Lounge', room: 'Lounge', alt: 'The Elegant Cocoon lounge, the stairs hung on ropes behind the sofa', cam: [11, 53, -8] },
      { img: 'e-a1', label: 'Stairs', room: 'Stairs', alt: 'Timber treads hung on ropes', area: 'Stairs to the bedroom · 5.8 m²', items: [['Timber treads hung on rope', 46, 60], ['Rope hangers', 53, 30], ['Timber handrail', 22, 36]], see: 1 },
      { img: 'e-bed', label: 'Bedroom', room: 'Bedroom', alt: 'The Elegant Cocoon bedroom, a carved timber panel behind the bed', cam: [72.4, 76, -90] },
      { img: 'e-b2', label: 'Wardrobe', room: 'Bedroom', alt: 'Cane webbing doors in a curved timber frame', area: 'Bedroom, first floor · 54.2 m²', items: [['Cane webbing doors', 66, 62], ['Curved timber frame', 24, 40]], see: 3 },
      { img: 'e-b1', label: 'Window', room: 'Bedroom', alt: 'A woman in a bathrobe at the window, sheer curtains', area: 'Bedroom, first floor · 54.2 m²', items: [['Sheer linen curtains', 78, 44], ['Full-height window', 70, 14]], see: 3, pos: '80% 50%' },
      { img: 'e-a2', label: 'Bathroom', room: 'Bathroom', alt: 'A freestanding stone bath by a window onto the trees', area: 'Bathroom, first floor · 20 m²', items: [['Freestanding stone bath', 30, 42], ['Timber side table', 92, 72], ['Window onto the trees', 30, 14]] },
    ],
  },
]

// The payment plan, from the sales team's financing brochure (17 Dec 2026): a down payment, the balance at 0% interest,
// a fixed €1,000 a month to the owner from opening, the rest of the net rental income paying off the balance.
// The brochure is in dollars; the client asked for euros (29 Dec 2026). Projected return range set by the client.
export const scheme = { monthly: 1000, down: [250_000, 300_000] as const, downStep: 5000, rate: [10, 18] as const, rateStep: 0.5, defaultRate: 15, months: 72 }
