// Stand-in facts for the demo film, shown by the dev server only while property.ts has none.
// The published build never includes them.
import type { Stop } from './film'
import { property, type Fact } from './property'

const sampleFacts: Fact[] = [
  { label: 'Bedrooms', value: 'Three' },
  { label: 'Guests', value: 'Six' },
  { label: 'Living area', value: '240 sqm' },
]
const sampleStopFacts: Record<string, string> = {
  Bedroom: 'One of three',
  'Dining room': 'Seats eight',
  'Living room': 'Two fireplaces',
  Deck: 'Off the living room',
  Pool: 'Twelve metres',
}

export const facts: Fact[] = property.facts ?? (import.meta.env.DEV ? sampleFacts : [])
export const stops: Stop[] =
  import.meta.env.DEV && !property.facts ? property.stops.map((s) => ({ fact: sampleStopFacts[s.name], ...s })) : property.stops
